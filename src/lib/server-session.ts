import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { and, eq, gt } from 'drizzle-orm';
import { db } from '@/db';
import { accounts, sessions, workspaces, accessPasses } from '@/db/schema';
import type { Workspace } from '@/lib/workspace';

export const digest = (s: string) => createHash('sha256').update(s).digest('hex');
export const cookieName = 'ai_employee_session';
export const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
export const failure = (status: number) => reply({ error: true }, status);
// Only the same-origin client can send this custom header. No cross-origin API access is enabled.
export const invalid = (req: Request) =>
  req.headers.get('x-workspace') !== '1' || Number(req.headers.get('content-length')) > 60000;
export type Principal = { id: string; email: string; role?: number | null; label?: string | null };

export async function session(): Promise<Principal | null> {
  const raw = (await cookies()).get(cookieName)?.value;
  if (!raw) return null;
  const [match] = await db
    .select({
      id: accounts.id,
      email: accounts.email,
      pass: sessions.pass,
      role: accessPasses.role,
      label: accessPasses.label,
    })
    .from(sessions)
    .innerJoin(accounts, eq(sessions.account, accounts.id))
    .leftJoin(
      accessPasses,
      and(
        eq(accessPasses.id, sessions.pass),
        eq(accessPasses.account, sessions.account),
        gt(accessPasses.expires, new Date()),
      ),
    )
    .where(and(eq(sessions.digest, digest(raw)), gt(sessions.expires, new Date())))
    .limit(1);
  if (!match || (match.pass && match.role !== 1 && match.role !== 2)) return null;
  return match;
}
export async function load(user: Principal) {
  const [row] = await db
    .select({ state: workspaces.state })
    .from(workspaces)
    .where(eq(workspaces.account, user.id));
  const workspace = row.state as Workspace;
  if (user.role) {
    // Restricted sessions may not inherit the owner's last preview role or email.
    return reply({ identity: user.label, limited: true, workspace: { ...workspace, role: user.role } });
  }
  return reply({ identity: user.email, limited: false, workspace });
}
export async function issueCookie(req: Request, token: string, expires: Date) {
  const secure = new URL(req.url).protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https';
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    sameSite: secure ? 'none' : 'lax',
    secure,
    partitioned: secure,
    expires,
    path: '/',
  });
}
export async function ownerSession(req: Request, user: Principal) {
  const token = randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + 14 * 86400000);
  await db.insert(sessions).values({ account: user.id, digest: digest(token), expires });
  await issueCookie(req, token, expires);
  return load(user);
}
export async function clearSession(req: Request) {
  const jar = await cookies();
  const value = jar.get(cookieName)?.value;
  if (value) await db.delete(sessions).where(eq(sessions.digest, digest(value)));
  await issueCookie(req, '', new Date(0));
  return reply({ ok: true });
}
