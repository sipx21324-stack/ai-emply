import { randomBytes } from 'node:crypto';
import { and, desc, eq, gt, isNull } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { accessPasses, sessions, workspaces } from '@/db/schema';
import { digest, failure, invalid, issueCookie, load, reply, session } from '@/lib/server-session';
import { bi, same, type Text } from '@/lib/catalog';
import type { Workspace } from '@/lib/workspace';

const fields = {
  id: accessPasses.id,
  label: accessPasses.label,
  role: accessPasses.role,
  claimed: accessPasses.claimed,
  expires: accessPasses.expires,
};
const create = z.object({
  label: z.string().trim().min(1).max(70),
  role: z.union([z.literal(1), z.literal(2)]),
});
const redeem = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[\w-]{32}$/),
});
function withLog(state: Workspace, label: Text, detail: string, role = 0) {
  return {
    ...state,
    logs: [{ at: Date.now(), label, detail: same(detail), role }, ...state.logs].slice(0, 600),
  };
}
async function owner() {
  const user = await session();
  if (!user || user.role) return null;
  const [w] = await db
    .select({ state: workspaces.state })
    .from(workspaces)
    .where(eq(workspaces.account, user.id));
  return (w.state as Workspace).role === 0 ? user : null;
}
export async function GET() {
  const user = await owner();
  if (!user) return failure(403);
  const passes = await db
    .select(fields)
    .from(accessPasses)
    .where(and(eq(accessPasses.account, user.id), gt(accessPasses.expires, new Date())))
    .orderBy(desc(accessPasses.expires));
  return reply({ passes });
}
export async function POST(req: Request) {
  if (invalid(req)) return failure(403);
  const body = await req.json().catch(() => null);
  if (body?.code !== undefined) {
    const result = redeem.safeParse(body);
    if (!result.success) return failure(400);
    const token = randomBytes(32).toString('hex');
    const pass = await db.transaction(async (tx) => {
      const now = new Date();
      // Claim and mint the restricted session in one transaction to prevent a second use.
      const [ticket] = await tx
        .update(accessPasses)
        .set({ claimed: now })
        .where(
          and(
            eq(accessPasses.digest, digest(result.data.code)),
            gt(accessPasses.expires, now),
            isNull(accessPasses.claimed),
          ),
        )
        .returning();
      if (!ticket) return null;
      await tx
        .insert(sessions)
        .values({
          account: ticket.account,
          digest: digest(token),
          expires: ticket.expires,
          pass: ticket.id,
        });
      const [w] = await tx
        .select()
        .from(workspaces)
        .where(eq(workspaces.account, ticket.account))
        .for('update');
      await tx
        .update(workspaces)
        .set({
          state: withLog(
            w.state as Workspace,
            bi('Access pass redeemed', 'استفاده از کد دسترسی'),
            ticket.label,
            ticket.role,
          ),
          updatedAt: now,
        })
        .where(eq(workspaces.account, ticket.account));
      return ticket;
    });
    if (!pass) return failure(401);
    await issueCookie(req, token, pass.expires);
    return load({ id: pass.account, email: '', label: pass.label, role: pass.role });
  }
  const user = await owner();
  if (!user) return failure(403);
  const input = create.safeParse(body);
  if (!input.success) return failure(400);
  const code = randomBytes(24).toString('base64url');
  const expires = new Date(Date.now() + 8 * 3600000);
  return db.transaction(async (tx) => {
    const [w] = await tx.select().from(workspaces).where(eq(workspaces.account, user.id)).for('update');
    const current = await tx
      .select({ id: accessPasses.id })
      .from(accessPasses)
      .where(and(eq(accessPasses.account, user.id), gt(accessPasses.expires, new Date())));
    if (current.length >= 12) return failure(409);
    const [pass] = await tx
      .insert(accessPasses)
      .values({ account: user.id, digest: digest(code), expires, ...input.data })
      .returning(fields);
    await tx
      .update(workspaces)
      .set({
        state: withLog(w.state as Workspace, bi('Access pass issued', 'صدور کد دسترسی'), input.data.label),
        updatedAt: new Date(),
      })
      .where(eq(workspaces.account, user.id));
    return reply({ code, pass });
  });
}
export async function DELETE(req: Request) {
  if (invalid(req)) return failure(403);
  const user = await owner();
  if (!user) return failure(403);
  const result = z.object({ id: z.string().uuid() }).safeParse(await req.json().catch(() => null));
  if (!result.success) return failure(400);
  return db.transaction(async (tx) => {
    // Deleting a pass also invalidates its session through the foreign key.
    const [pass] = await tx
      .delete(accessPasses)
      .where(and(eq(accessPasses.account, user.id), eq(accessPasses.id, result.data.id)))
      .returning(fields);
    if (!pass) return failure(404);
    const [w] = await tx.select().from(workspaces).where(eq(workspaces.account, user.id)).for('update');
    await tx
      .update(workspaces)
      .set({
        state: withLog(w.state as Workspace, bi('Access revoked', 'لغو دسترسی'), pass.label),
        updatedAt: new Date(),
      })
      .where(eq(workspaces.account, user.id));
    return reply({ ok: true });
  });
}
