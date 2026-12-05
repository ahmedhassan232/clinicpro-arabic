import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import * as S from "@/db/schema";
import { createSession, hashPassword, normalizeEmail, sameOriginMutationAllowed } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

const registerSchema = z.object({
  email: z.string().trim().email("برجاء إدخال عنوان بريد إلكتروني صحيح"),
  password: z
    .string()
    .min(8, "يجب ألا تقل كلمة المرور عن 8 أحرف")
    .max(128, "كلمة المرور طويلة جدًا"),
  fullName: z.string().trim().min(2).max(120).optional(),
  kind: z.enum(["clinic", "doctor", "patient"]).default("clinic"),
  clinicName: z.string().trim().min(2).max(150).optional(),
  phone: z.string().trim().max(32).optional(),
  specialty: z.string().trim().max(120).optional(),
});

export async function POST(req: Request) {
  try {
    if (!sameOriginMutationAllowed(req)) {
      return Response.json({ ok: false, error: "مصدر الطلب غير مسموح به" }, { status: 403 });
    }

    const ip = getClientIp(req);
    const limit = await checkRateLimit({
      key: `register:ip:${ip}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!limit.allowed) {
      return rateLimitResponse(limit.retryAfterSeconds);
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

    const parsed = registerSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "بيانات التسجيل غير صحيحة",
        },
        { status: 400 },
      );
    }

    const email = normalizeEmail(parsed.data.email);
    const { password, fullName, kind, clinicName, phone, specialty } = parsed.data;

    const existing = await db
      .select({ id: S.users.id })
      .from(S.users)
      .where(eq(S.users.email, email))
      .limit(1);

    if (existing.length > 0) {
      return Response.json(
        { ok: false, error: "البريد الإلكتروني مسجل بالفعل — برجاء تسجيل الدخول" },
        { status: 409 },
      );
    }

    const role =
      kind === "clinic"
        ? "org_owner"
        : kind === "doctor"
          ? "doctor"
          : "patient";

    const passwordHash = await hashPassword(password);
    const displayName = fullName || email.split("@")[0];

    const createdUser = await db.transaction(async (tx) => {
      const [u] = await tx
        .insert(S.users)
        .values({
          email,
          fullName: displayName,
          role,
          phone: phone || null,
          passwordHash,
        })
        .onConflictDoNothing({ target: S.users.email })
        .returning({ id: S.users.id, role: S.users.role });
      if (!u) return null;

      if (kind === "clinic" || kind === "doctor") {
        // Public doctor registration creates a solo practice; it must never attach the user
        // to an unrelated tenant selected by database ordering.
        const practiceName = kind === "clinic" ? (clinicName || displayName) : (clinicName || `${displayName} Practice`);
        const baseSlug = practiceName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 40);
        const slug = `${baseSlug || "clinic"}-${Date.now().toString(36)}`;

        const [org] = await tx
          .insert(S.organizations)
          .values({
            name: practiceName,
            slug,
            city: "القاهرة",
          })
          .returning({ id: S.organizations.id });

        const [branch] = await tx
          .insert(S.branches)
          .values({
            organizationId: org.id,
            name: "الفرع الرئيسي",
            city: "القاهرة",
          })
          .returning({ id: S.branches.id });

        await tx.insert(S.memberships).values({
          userId: u.id,
          organizationId: org.id,
          branchId: branch.id,
          role: kind === "doctor" ? "doctor" : "org_owner",
        });

        if (kind === "doctor") {
          await tx.insert(S.doctors).values({
            organizationId: org.id,
            branchId: branch.id,
            userId: u.id,
            fullName: displayName,
            specialty: specialty || "طب عام",
            email,
            phone: phone || null,
          });
        } else {
          const planRows = await tx.select({ id: S.plans.id, slug: S.plans.slug }).from(S.plans).limit(10);
          const pro = planRows.find((p) => p.slug === "professional") || planRows[0];
          if (pro) await tx.insert(S.subscriptions).values({ organizationId: org.id, planId: pro.id, status: "trial" });
        }
      }

      return u;
    });

    if (!createdUser) {
      return Response.json({ ok: false, error: "البريد الإلكتروني مسجل بالفعل — برجاء تسجيل الدخول" }, { status: 409 });
    }
    await createSession(createdUser.id, req);

    const redirect = kind === "patient" ? "/portal/dashboard" : kind === "clinic" ? "/onboarding" : "/app/dashboard";

    return Response.json({ ok: true, redirect }, { status: 201 });
  } catch {
    return Response.json(
      { ok: false, error: "حدث خطأ داخلي أثناء التسجيل" },
      { status: 500 },
    );
  }
}
