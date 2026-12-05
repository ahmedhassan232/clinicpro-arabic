import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  createSession,
  activeMembership,
  defaultRedirectForRole,
  hashPassword,
  normalizeEmail,
  sanitizeRedirectPath,
  sameOriginMutationAllowed,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const loginSchema = z.object({
  email: z.string().trim().email("برجاء إدخال عنوان بريد إلكتروني صحيح").max(255),
  password: z.string().min(1, "كلمة المرور مطلوبة").max(128),
  next: z.string().optional(),
});

// A randomized dummy hash makes unknown accounts and legacy hash failures pay
// the same bcrypt cost as ordinary invalid-password attempts.
const dummyPasswordHash = hashPassword(randomBytes(32).toString("hex"));

function loginFailure(
  req: Request,
  formSubmission: boolean,
  code: string,
  message: string,
  status: number,
  nextPath?: string,
): Response {
  if (formSubmission) {
    const url = new URL("/login", req.url);
    url.searchParams.set("error", code);
    if (nextPath) {
      url.searchParams.set("next", sanitizeRedirectPath(nextPath));
    }
    return Response.redirect(url, 303);
  }
  return Response.json({ ok: false, error: message }, { status });
}

function safeDatabaseErrorCode(error: unknown): string | undefined {
  let current = error;
  for (let depth = 0; depth < 3; depth += 1) {
    if (!current || typeof current !== "object") return undefined;

    if (
      "code" in current &&
      typeof current.code === "string" &&
      /^[0-9A-Z]{5}$/.test(current.code)
    ) {
      return current.code;
    }

    current = "cause" in current ? current.cause : undefined;
  }
  return undefined;
}

export async function POST(req: Request) {
  let formSubmission = !(req.headers.get("content-type") || "").includes("application/json");
  let nextPath: string | undefined;
  let loginStage = "origin-check";
  try {
    loginStage = "origin-check";
    if (!sameOriginMutationAllowed(req)) {
      console.warn("[LOGIN_ORIGIN_REJECTED]");

      return Response.json(
        { ok: false, error: "مصدر الطلب غير مسموح به" },
        { status: 403 },
      );
    }

    loginStage = "ip-rate-limit";
    const ip = getClientIp(req);
    const ipLimit = await checkRateLimit({
      key: `login:ip:${ip}`,
      limit: 20,
      windowMs: 15 * 60 * 1000,
    });
    if (!ipLimit.allowed) {
      return loginFailure(
        req,
        formSubmission,
        "rate_limit",
        "محاولات تسجيل الدخول كثيرة جدًا. برجاء الانتظار والمحاولة مرة أخرى.",
        429,
      );
    }

    let rawBody: unknown;
    loginStage = "request-parse";
    try {
      rawBody = formSubmission
        ? Object.fromEntries((await req.formData()).entries())
        : await req.json();
      if (
        rawBody &&
        typeof rawBody === "object" &&
        "next" in rawBody &&
        typeof rawBody.next === "string"
      ) {
        nextPath = rawBody.next;
      }
    } catch {
      return loginFailure(req, formSubmission, "invalid",       "بيانات الطلب غير صحيحة", 400);
    }

    loginStage = "input-validation";
    const parsed = loginSchema.safeParse(rawBody);
    if (!parsed.success) {
      return loginFailure(
        req,
        formSubmission,
        "invalid",
        parsed.error.issues[0]?.message || "البريد الإلكتروني وكلمة المرور مطلوبان",
        400,
        nextPath,
      );
    }

    const email = normalizeEmail(parsed.data.email);
    nextPath = parsed.data.next || nextPath;
    loginStage = "account-rate-limit";
    const accountLimit = await checkRateLimit({
      key: `login:account:${email}`,
      limit: 12,
      windowMs: 15 * 60 * 1000,
    });
    if (!accountLimit.allowed) {
      return loginFailure(
        req,
        formSubmission,
        "rate_limit",
        "محاولات تسجيل الدخول كثيرة جدًا. برجاء الانتظار والمحاولة مرة أخرى.",
        429,
        nextPath,
      );
    }
    loginStage = "email-rate-limit";
    const emailLimit = await checkRateLimit({
      key: `login:acct:${ip}:${email}`,
      limit: 8,
      windowMs: 15 * 60 * 1000,
    });
    if (!emailLimit.allowed) {
      return loginFailure(
        req,
        formSubmission,
        "rate_limit",
        "محاولات تسجيل الدخول كثيرة جدًا. برجاء الانتظار والمحاولة مرة أخرى.",
        429,
        nextPath,
      );
    }

    loginStage = "user-query";
    const rows = await db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        role: users.role,
        isActive: users.isActive,
        passwordHash: users.passwordHash,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    const user = rows[0];
    if (!user) {
      loginStage = "password-verification";
      await verifyPassword(parsed.data.password, await dummyPasswordHash);
      return loginFailure(req, formSubmission, "credentials", "البريد الإلكتروني أو كلمة المرور غير صحيحة", 401, nextPath);
    }

    loginStage = "password-verification";
    const { valid, needsRehash } = await verifyPassword(
      parsed.data.password,
      user.passwordHash,
    );
    if (!valid) {
      if (
        !user.passwordHash.startsWith("$2") &&
        !user.passwordHash.startsWith("$clinicpro-bcrypt-sha256$")
      ) {
        await verifyPassword(parsed.data.password, await dummyPasswordHash);
      }
      return loginFailure(req, formSubmission, "credentials", "البريد الإلكتروني أو كلمة المرور غير صحيحة", 401, nextPath);
    }

    if (!user.isActive) {
      return loginFailure(
        req,
        formSubmission,
        "inactive",
        "حسابك غير نشط. برجاء التواصل مع مسؤول العيادة.",
        403,
        nextPath,
      );
    }

    if (needsRehash) {
      loginStage = "password-rehash";
      const upgradedHash = await hashPassword(parsed.data.password);
      await db
        .update(users)
        .set({ passwordHash: upgradedHash, updatedAt: new Date() })
        .where(eq(users.id, user.id));
    }

    loginStage = "session-creation";
    await createSession(user.id, req);

    loginStage = "membership-query";
    const membership = user.role === "patient" || user.role === "super_admin"
      ? null
      : await activeMembership(user.id);
    const defaultRedirect = !membership && user.role !== "patient" && user.role !== "super_admin"
      ? "/onboarding"
      : defaultRedirectForRole(user.role);
    const redirect = parsed.data.next
      ? sanitizeRedirectPath(parsed.data.next, defaultRedirect)
      : defaultRedirect;

    loginStage = "response-generation";
    if (formSubmission) {
      return Response.redirect(new URL(redirect, req.url), 303);
    }

    return Response.json(
      {
        ok: true,
        redirect,
        user: {
          id: user.id,
          role: user.role,
          fullName: user.fullName,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    const errCode = safeDatabaseErrorCode(error);
    console.error("[LOGIN_INTERNAL_ERROR]", {
      loginStage,
      type:
        error instanceof TypeError
          ? "TypeError"
          : error instanceof RangeError
            ? "RangeError"
            : error instanceof ReferenceError
              ? "ReferenceError"
              : error instanceof SyntaxError
                ? "SyntaxError"
                : error instanceof Error
                  ? "Error"
                  : "UnknownError",
      ...(errCode ? { code: errCode } : {}),
    });

    return loginFailure(
      req,
      formSubmission,
      "server",
      "حدث خطأ داخلي أثناء تسجيل الدخول",
      500,
      nextPath,
    );
  }
}
