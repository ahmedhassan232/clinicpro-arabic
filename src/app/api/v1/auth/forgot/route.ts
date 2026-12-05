import { randomBytes } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users, verificationTokens } from "@/db/schema";
import { hashSessionToken, normalizeEmail, sameOriginMutationAllowed } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

const forgotSchema = z.object({
  email: z.string().trim().email("برجاء إدخال عنوان بريد إلكتروني صحيح").max(255),
});

const RESET_MESSAGE = "إذا كان الحساب نشطًا، فقد أرسلنا رابط استعادة كلمة المرور.";
const RESET_TTL_MS = 30 * 60 * 1000;

function mailConfig() {
  return {
    apiKey: process.env.RESEND_API_KEY,
    from: process.env.AUTH_EMAIL_FROM,
    baseUrl: process.env.APP_BASE_URL,
  };
}

export async function POST(req: Request) {
  try {
    if (!sameOriginMutationAllowed(req)) {
      return Response.json({ ok: false, error: "مصدر الطلب غير مسموح به" }, { status: 403 });
    }

    const ip = getClientIp(req);
    const ipLimit = await checkRateLimit({ key: `forgot:ip:${ip}`, limit: 8, windowMs: 15 * 60 * 1000 });
    if (!ipLimit.allowed) return rateLimitResponse(ipLimit.retryAfterSeconds);

    let rawBody: unknown;
    try {
      const contentType = req.headers.get("content-type") || "";
      rawBody = contentType.includes("application/json")
        ? await req.json()
        : Object.fromEntries((await req.formData()).entries());
    } catch {
      return Response.json({ ok: false, error: "بيانات الطلب غير صحيحة" }, { status: 400 });
    }

    const parsed = forgotSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { ok: false, error: parsed.error.issues[0]?.message || "البريد الإلكتروني مطلوب" },
        { status: 400 },
      );
    }

    const email = normalizeEmail(parsed.data.email);
    const emailLimit = await checkRateLimit({ key: `forgot:email:${email}`, limit: 4, windowMs: 60 * 60 * 1000 });
    if (!emailLimit.allowed) return rateLimitResponse(emailLimit.retryAfterSeconds);

    const config = mailConfig();
    const hasAnyMailConfig = Boolean(config.apiKey || config.from || config.baseUrl);
    const hasCompleteMailConfig = Boolean(config.apiKey && config.from && config.baseUrl);
    const production = process.env.NODE_ENV === "production";

    // Never query the account table when production delivery is not configured.
    // This keeps both status and response independent of whether the address exists.
    if ((production && !hasCompleteMailConfig) || (hasAnyMailConfig && !hasCompleteMailConfig)) {
      return Response.json(
        { ok: false, error: "استعادة كلمة المرور غير متاحة حاليًا. برجاء التواصل مع المسؤول." },
        { status: 503 },
      );
    }

    const [user] = await db
      .select({ email: users.email })
      .from(users)
      .where(and(eq(users.email, email), eq(users.isActive, true)))
      .limit(1);

    if (!user) return Response.json({ ok: true, message: RESET_MESSAGE }, { status: 202 });

    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = hashSessionToken(rawToken);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + RESET_TTL_MS);

    await db.transaction(async (tx) => {
      await tx
        .update(verificationTokens)
        .set({ consumedAt: now })
        .where(and(
          eq(verificationTokens.identifier, email),
          eq(verificationTokens.type, "password_reset"),
          isNull(verificationTokens.consumedAt),
        ));
      await tx.insert(verificationTokens).values({
        identifier: email,
        token: tokenHash,
        type: "password_reset",
        expiresAt,
      });
    });

    let baseUrl: URL;
    try {
      const configuredBase = config.baseUrl || new URL(req.url).origin;
      baseUrl = new URL(configuredBase);
      if (production && baseUrl.protocol !== "https:") throw new Error("مطلوب اتصال آمن");
      if (baseUrl.username || baseUrl.password) throw new Error("بيانات الاعتماد غير مسموح بها في عنوان الرابط");
    } catch {
      await db.update(verificationTokens)
        .set({ consumedAt: new Date() })
        .where(and(eq(verificationTokens.token, tokenHash), isNull(verificationTokens.consumedAt)))
        .catch(() => {});
      return Response.json(
        { ok: false, error: "استعادة كلمة المرور غير متاحة حاليًا. برجاء التواصل مع المسؤول." },
        { status: 503 },
      );
    }

    const resetUrl = new URL("/reset-password", baseUrl);
    resetUrl.searchParams.set("token", rawToken);

    if (hasCompleteMailConfig) {
      try {
        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${config.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: config.from,
            to: [user.email],
            subject: "استعادة كلمة مرور كلينيك برو",
            text: `استخدم هذا الرابط لاستعادة كلمة المرور. ينتهي خلال 30 دقيقة: ${resetUrl.toString()}`,
            html: `<p>تلقينا طلبًا لاستعادة كلمة مرور حسابك في كلينيك برو.</p><p><a href="${resetUrl.toString()}">استعادة كلمة المرور</a></p><p>ينتهي الرابط خلال 30 دقيقة. إذا لم تطلب ذلك، يمكنك تجاهل الرسالة.</p>`,
          }),
          cache: "no-store",
        });
        if (!response.ok) throw new Error("مزود البريد رفض الطلب");
      } catch {
        await db.update(verificationTokens)
          .set({ consumedAt: new Date() })
          .where(and(eq(verificationTokens.token, tokenHash), isNull(verificationTokens.consumedAt)))
          .catch(() => {});
        console.error("[auth] password reset email delivery failed");
        return Response.json({ ok: true, message: RESET_MESSAGE }, { status: 202 });
      }

      return Response.json({ ok: true, message: RESET_MESSAGE }, { status: 202 });
    }

    // Local development only: make the generated link available to the UI so
    // the flow can be exercised without configuring an email provider.
    return Response.json({
      ok: true,
      message: RESET_MESSAGE,
      developmentResetUrl: resetUrl.toString(),
    }, { status: 202 });
  } catch {
    return Response.json({ ok: false, error: "حدث خطأ داخلي" }, { status: 500 });
  }
}
