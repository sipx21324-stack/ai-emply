import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { accounts, workspaces } from '@/db/schema';
import { apply, actionSchema, seed, type Workspace } from '@/lib/workspace';
import { same } from '@/lib/catalog';
import { clearSession, failure, invalid, load, ownerSession, reply, session } from '@/lib/server-session';

const derive = promisify(scrypt);
export async function GET() {
  const user = await session();
  return user ? load(user) : reply({ identity: null });
}
const credentials = z.object({
  mode: z.enum(['login', 'register']),
  email: z.string().trim().toLowerCase().email().max(250),
  password: z.string().min(8).max(128),
  company: z.string().trim().max(100).optional(),
  owner: z.string().trim().max(100).optional(),
});
export async function POST(req: Request) {
  if (invalid(req)) return failure(403);
  const parsed = credentials.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return failure(400);
  const { mode, email, password, company, owner } = parsed.data;
  let user: { id: string; email: string };
  if (mode === 'register') {
    if (!company || !owner) return failure(400);
    const salt = randomBytes(16).toString('hex');
    const hash = ((await derive(password, salt, 64)) as Buffer).toString('hex');
    const created = await db.transaction(async (tx) => {
      const [a] = await tx
        .insert(accounts)
        .values({ email, passwordHash: salt + ':' + hash })
        .onConflictDoNothing()
        .returning({ id: accounts.id, email: accounts.email });
      if (!a) return null;
      const workspace = seed(Date.now());
      workspace.company = same(company);
      workspace.owner = same(owner);
      await tx.insert(workspaces).values({ account: a.id, state: workspace });
      return a;
    });
    if (!created) return failure(409);
    user = created;
  } else {
    const [a] = await db.select().from(accounts).where(eq(accounts.email, email)).limit(1);
    const [salt, hash] = a?.passwordHash.split(':') ?? ['missing', ''];
    const key = (await derive(password, salt, 64)) as Buffer;
    if (!a || !timingSafeEqual(key, Buffer.from(hash, 'hex'))) return failure(401);
    user = a;
  }
  return ownerSession(req, user);
}
export async function PATCH(req: Request) {
  if (invalid(req)) return failure(403);
  const user = await session();
  if (!user) return failure(401);
  const parsed = actionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return failure(400);
  if (user.role && parsed.data.type === 'role') return failure(403);
  try {
    return await db.transaction(async (tx) => {
      const [row] = await tx.select().from(workspaces).where(eq(workspaces.account, user.id)).for('update');
      const current = row.state as Workspace;
      const state = apply(user.role ? { ...current, role: user.role } : current, parsed.data, Date.now());
      if (user.role) {
        // A restricted session cannot change the owner's role preview or assignment.
        state.role = current.role;
        if (user.label && state.logs[0]) state.logs[0].actor = user.label;
      }
      await tx
        .update(workspaces)
        .set({ state, updatedAt: new Date() })
        .where(eq(workspaces.account, user.id));
      return reply({ ok: true });
    });
  } catch {
    return failure(422);
  }
}
export async function DELETE(req: Request) {
  if (invalid(req)) return failure(403);
  return clearSession(req);
}
