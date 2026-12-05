import { desc } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { requirePlatformAdmin } from "@/lib/rbac";
import { sameOriginMutationAllowed } from "@/lib/auth";

const contactSchema = z.object({
  name: z.string().trim().min(2, "الاسم مطلوب").max(255),
  email: z.string().trim().email("البريد الإلكتروني الصحيح مطلوب").max(255),
  phone: z.string().trim().max(32).optional(),
  subject: z.string().trim().max(255).optional(),
  message: z.string().trim().min(5, "الرسالة مطلوبة").max(5000),
});

export async function POST(req: Request) {
  try {
    if (!sameOriginMutationAllowed(req)) {
      return Response.json({ ok: false, error: "مصدر الطلب غير مسموح به" }, { status: 403 });
    }
    const ip = getClientIp(req);
    const limit = await checkRateLimit({
      key: `contact:ip:${ip}`,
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

    const parsed = contactSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { ok: false, error: parsed.error.issues[0]?.message || "بيانات التواصل غير صحيحة" },
        { status: 400 },
      );
    }

    await db.insert(contactMessages).values({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone || null,
      subject: parsed.data.subject || null,
      message: parsed.data.message,
    });

    const wantsHtml = (req.headers.get("accept") || "").includes("text/html");
    if (wantsHtml || !isJson) {
      return Response.redirect(new URL("/contact?sent=1", req.url), 303);
    }
    return Response.json({ ok: true }, { status: 201 });
  } catch {
    return Response.json({ ok: false, error: "تعذر إرسال رسالة التواصل" }, { status: 500 });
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
      .from(contactMessages)
      .orderBy(desc(contactMessages.id))
      .limit(100);

    return Response.json({ ok: true, data: rows }, { status: 200 });
  } catch {
    return Response.json({ ok: false, error: "تعذر تحميل رسائل التواصل" }, { status: 500 });
  }
}
