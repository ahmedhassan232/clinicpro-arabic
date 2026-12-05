import { and, eq, gt, isNull } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { sessions, users, verificationTokens } from "@/db/schema";
import { hashPassword, hashSessionToken, sameOriginMutationAllowed } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

const resetSchema = z.object({
  token: z.string().trim().regex(/^[a-f0-9]{64}$/i, "رمز الاستعادة غير صالح أو مفقود"),
  password: z
    .string()
    .min(8, "يجب ألا تقل كلمة المرور عن 8 أحرف")
    .max(128, "كلمة المرور طويلة جدًا"),
});

export async function POST(req: Request) {
  try {
    if (!sameOriginMutationAllowed(req)) {
      return Response.json({ ok: false, error: "مصدر الطلب غير مسموح به" }, { status: 403 });
    }

    const ip = getClientIp(req);
    const ipLimit = await checkRateLimit({
      key: `reset:ip:${ip}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!ipLimit.allowed) {
      return rateLimitResponse(ipLimit.retryAfterSeconds);
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return Response.json(
        { ok: false, error: "بيانات الطلب غير صحيحة" },
        { status: 400 },
      );
    }

    const parsed = resetSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { ok: false, error: parsed.error.issues[0]?.message || "طلب استعادة كلمة المرور غير صالح" },
        { status: 400 },
      );
    }

    const tokenHash = hashSessionToken(parsed.data.token);
    const now = new Date();
    const newHash = await hashPassword(parsed.data.password);

    const reset = await db.transaction(async (tx) => {
      const [token] = await tx
        .select({ id: verificationTokens.id, identifier: verificationTokens.identifier })
        .from(verificationTokens)
        .where(and(
          eq(verificationTokens.token, tokenHash),
          eq(verificationTokens.type, "password_reset"),
          isNull(verificationTokens.consumedAt),
          gt(verificationTokens.expiresAt, now),
        ))
        .limit(1);
      if (!token) return false;

      const [user] = await tx
        .select({ id: users.id, isActive: users.isActive })
        .from(users)
        .where(eq(users.email, token.identifier))
        .limit(1);
      if (!user || !user.isActive) return false;

      const [consumed] = await tx
        .update(verificationTokens)
        .set({ consumedAt: now })
        .where(and(
          eq(verificationTokens.id, token.id),
          isNull(verificationTokens.consumedAt),
        ))
        .returning({ id: verificationTokens.id });
      if (!consumed) return false;

      await tx
        .update(users)
        .set({ passwordHash: newHash, updatedAt: now })
        .where(eq(users.id, user.id));

      // Invalidate all active sessions after password reset
      await tx.delete(sessions).where(eq(sessions.userId, user.id));
      return true;
    });

    if (!reset) {
      return Response.json(
        { ok: false, error: "رابط الاستعادة غير صالح أو انتهت صلاحيته" },
        { status: 400 },
      );
    }

    return Response.json(
      { ok: true, message: "تم تغيير كلمة المرور بنجاح. برجاء تسجيل الدخول." },
      { status: 200 },
    );
  } catch {
    return Response.json(
      { ok: false, error: "حدث خطأ داخلي" },
      { status: 500 },
    );
  }
}
