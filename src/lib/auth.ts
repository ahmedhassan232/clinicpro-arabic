import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { branches, memberships, organizations, sessions, users } from "@/db/schema";
import { checkRateLimit as checkSharedRateLimit, getClientIp } from "@/lib/rate-limit";
import { hashPassword, verifyPassword } from "@/lib/password";
import { hashSessionToken } from "@/lib/session-token";
import { requestUsesHttpsTransport } from "@/lib/request-security";

export { hashPassword, verifyPassword } from "@/lib/password";
export { hashSessionToken } from "@/lib/session-token";
export { sameOriginMutationAllowed, sanitizeRedirectPath } from "@/lib/request-security";

export const SESSION_COOKIE_NAME = "clinicpro_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

export interface AuthUser {
  id: number;
  email: string;
  phone: string | null;
  fullName: string;
  avatarUrl: string | null;
  role: string;
  locale: string;
  isActive: boolean;
}

export function normalizeEmail(email: unknown): string {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function sessionCookieOptions(expires: Date, secure: boolean) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    expires,
  };
}

export async function createSession(userId: number, request: Request): Promise<string> {
  const jar = await cookies();

  // Prevent session fixation by invalidating any prior session cookie token
  const existingToken = jar.get(SESSION_COOKIE_NAME)?.value;
  if (existingToken && /^[a-f0-9]{64}$/i.test(existingToken)) {
    await db
      .delete(sessions)
      .where(eq(sessions.token, hashSessionToken(existingToken)));
  }

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);

  await db.insert(sessions).values({ userId, token: tokenHash, expiresAt });

  jar.set(
    SESSION_COOKIE_NAME,
    token,
    sessionCookieOptions(expiresAt, requestUsesHttpsTransport(request)),
  );
  return token;
}

export async function destroySession(request?: Request): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE_NAME)?.value;
  const secure = request
    ? requestUsesHttpsTransport(request)
    : process.env.NODE_ENV === "production";
  try {
    if (token && /^[a-f0-9]{64}$/i.test(token)) {
      await db.delete(sessions).where(eq(sessions.token, hashSessionToken(token)));
    }
  } finally {
    jar.set(SESSION_COOKIE_NAME, "", {
      ...sessionCookieOptions(new Date(0), secure),
      maxAge: 0,
    });
  }
}

export async function destroyAllUserSessions(userId: number): Promise<void> {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}

export async function currentUser(): Promise<AuthUser | null> {
  try {
    const jar = await cookies();
    const token = jar.get(SESSION_COOKIE_NAME)?.value;
    if (!token || !/^[a-f0-9]{64}$/i.test(token)) return null;

    const tokenHash = hashSessionToken(token);
    const sessionRows = await db
      .select({
        id: sessions.id,
        userId: sessions.userId,
        expiresAt: sessions.expiresAt,
      })
      .from(sessions)
      .where(eq(sessions.token, tokenHash))
      .limit(1);

    const session = sessionRows[0];
    if (!session) return null;

    const now = Date.now();
    const expiresMs = new Date(session.expiresAt).getTime();
    if (Number.isNaN(expiresMs) || expiresMs <= now) {
      await db.delete(sessions).where(eq(sessions.id, session.id)).catch(() => {});
      return null;
    }

    const userRows = await db
      .select({
        id: users.id,
        email: users.email,
        phone: users.phone,
        fullName: users.fullName,
        avatarUrl: users.avatarUrl,
        role: users.role,
        locale: users.locale,
        isActive: users.isActive,
      })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    const user = userRows[0];
    if (!user || !user.isActive) {
      await db.delete(sessions).where(eq(sessions.id, session.id)).catch(() => {});
      return null;
    }

    return user;
  } catch {
    return null;
  }
}

/**
 * Strictly checks that the authenticated user has one of the allowed roles.
 * Platform super_admin does NOT automatically bypass clinic/portal role checks.
 */
export async function requireRole(allowed: string[]): Promise<AuthUser | null> {
  const user = await currentUser();
  if (!user) return null;
  if (!allowed.includes(user.role)) return null;
  return user;
}

export async function activeMembership(userId: number) {
  const [membership] = await db.select().from(memberships)
    .innerJoin(organizations, eq(memberships.organizationId, organizations.id))
    .where(and(
      eq(memberships.userId, userId),
      eq(memberships.isActive, true),
      eq(organizations.isActive, true),
    ))
    .orderBy(memberships.id).limit(1);
  return membership?.memberships || null;
}

export async function requireClinicAccess(allowedRoles: string[]) {
  const user = await currentUser();
  if (!user || user.role === "super_admin" || user.role === "patient") return null;
  try {
    const membership = await activeMembership(user.id);
    if (!membership || !membership.isActive) return null;
    if (
      membership.role !== user.role ||
      !allowedRoles.includes(user.role) ||
      !allowedRoles.includes(membership.role) ||
      (membership.role === "branch_manager" && membership.branchId === null)
    ) return null;
    if (membership.branchId !== null) {
      const [branch] = await db.select({ id: branches.id }).from(branches).where(and(
        eq(branches.id, membership.branchId),
        eq(branches.organizationId, membership.organizationId),
        eq(branches.isActive, true),
      )).limit(1);
      if (!branch) return null;
    }
    return { user, membership };
  } catch {
    return null;
  }
}

export function requestIp(request: Request): string {
  return getClientIp(request);
}

export async function checkRateLimit(key: string, limit: number, windowMs: number) {
  return checkSharedRateLimit({ key, limit, windowMs });
}
export const revokeCurrentSession = destroySession;

export async function sessionCookiePresent(): Promise<boolean> {
  try { return Boolean((await cookies()).get(SESSION_COOKIE_NAME)?.value); }
  catch { return false; }
}

export function defaultRedirectForRole(role: string): string {
  if (role === "super_admin") return "/admin/dashboard";
  if (role === "patient") return "/portal/dashboard";
  return "/app/dashboard";
}

