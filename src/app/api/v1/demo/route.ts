import { desc } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { demoRequests } from "@/db/schema";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { requirePlatformAdmin } from "@/lib/rbac";
import { sameOriginMutationAllowed } from "@/lib/auth";

const demoSchema = z.object({
  name: z.string().trim().min(2, "الاسم مطلوب").max(255),
  email: z.string().trim().email("البريد الإلكتروني الصحيح مطلوب").max(255),
  phone: z.string().trim().min(6, "رقم الهاتف مطلوب").max(32),
  clinicName: z.string().trim().max(255).optional(),
  specialty: z.string().trim().max(128).optional(),
  doctorsCount: z.string().trim().max(32).optional(),
  message: z.string().trim().max(5000).optional(),
});

export async function POST(req: Request) {
  try {
    if (!sameOriginMutationAllowed(req)) {
      return Response.json({ ok: false, error: "مصدر الطلب غير مسموح به" }, { status: 403 });
    }
    const ip = getClientIp(req);
    const limit = await checkRateLimit({
      key: `demo:ip:${ip}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!limit.allowed) {
      return rateLimitResponse(limit.retryAfterSeconds);
    }

    const ct = req.headers.get("content-type") || "";
    const isJson = ct.includes("application/json");
    let rawBody: unknown;
    try {
      rawBody = isJson
        ? await req.json()
        : Object.fromEntries((await req.formData()).entries());
    } catch {
      return Response.json({ ok: false, error: "بيانات الطلب غير صحيحة" }, { status: 400 });
    }

    const parsed = demoSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { ok: false, error: parsed.error.issues[0]?.message || "بيانات طلب العرض غير صحيحة" },
        { status: 400 },
      );
    }

    await db.insert(demoRequests).values({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      clinicName: parsed.data.clinicName || null,
      specialty: parsed.data.specialty || null,
      doctorsCount: parsed.data.doctorsCount || null,
      message: parsed.data.message || null,
    });

    if (!isJson) {
      return Response.redirect(new URL("/book-demo?sent=1", req.url), 303);
    }
    return Response.json({ ok: true }, { status: 201 });
  } catch {
    return Response.json({ ok: false, error: "تعذر إرسال طلب العرض التوضيحي" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const auth = await requirePlatformAdmin();
    if (!auth.ok) {
      return Response.json({ ok: false, error: auth.error }, { status: auth.status });
    }

    const rows = await db
      .select()
      .from(demoRequests)
      .orderBy(desc(demoRequests.id))
      .limit(100);

    return Response.json({ ok: true, data: rows }, { status: 200 });
  } catch {
    return Response.json({ ok: false, error: "تعذر تحميل طلبات العرض التوضيحي" }, { status: 500 });
  }
}
