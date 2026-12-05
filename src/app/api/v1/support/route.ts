import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { supportTickets } from "@/db/schema";
import { currentUser, sameOriginMutationAllowed } from "@/lib/auth";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

const createSupportSchema = z.object({
  subject: z.string().trim().min(2, "الموضوع مطلوب").max(255),
  message: z.string().trim().min(5, "الرسالة مطلوبة").max(5000),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
});

export async function POST(req: Request) {
  try {
    if (!sameOriginMutationAllowed(req)) {
      return Response.json({ ok: false, error: "مصدر الطلب غير مسموح به" }, { status: 403 });
    }
    const ip = getClientIp(req);
    const limit = await checkRateLimit({
      key: `support:ip:${ip}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!limit.allowed) {
      return rateLimitResponse(limit.retryAfterSeconds);
    }

    const ct = req.headers.get("content-type") || "";
    const isJson = ct.includes("application/json");
    let rawBody: Record<string, unknown>;
    try {
      rawBody = isJson
        ? ((await req.json()) as Record<string, unknown>)
        : (Object.fromEntries((await req.formData()).entries()) as Record<string, unknown>);
    } catch {
      return Response.json({ ok: false, error: "بيانات الطلب غير صحيحة" }, { status: 400 });
    }

    const normalized = {
      ...rawBody,
      priority:
        typeof rawBody.priority === "string"
          ? rawBody.priority.trim().toLowerCase()
          : "normal",
    };

    const parsed = createSupportSchema.safeParse(normalized);
    if (!parsed.success) {
      return Response.json(
        { ok: false, error: parsed.error.issues[0]?.message || "بيانات طلب الدعم غير صحيحة" },
        { status: 400 },
      );
    }

    const user = await currentUser();
    await db.insert(supportTickets).values({
      userId: user?.id ?? null,
      subject: parsed.data.subject,
      message: parsed.data.message,
      priority: parsed.data.priority,
    });

    if (!isJson) {
      return Response.redirect(new URL("/support?sent=1", req.url), 303);
    }
    return Response.json({ ok: true }, { status: 201 });
  } catch {
    return Response.json({ ok: false, error: "تعذر إرسال تذكرة الدعم" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const user = await currentUser();
    if (!user) {
      return Response.json({ ok: false, error: "تسجيل الدخول مطلوب" }, { status: 401 });
    }

    const rows =
      user.role === "super_admin"
        ? await db.select().from(supportTickets).orderBy(desc(supportTickets.id)).limit(100)
        : await db
            .select()
            .from(supportTickets)
            .where(eq(supportTickets.userId, user.id))
            .orderBy(desc(supportTickets.id))
            .limit(50);

    return Response.json({ ok: true, data: rows }, { status: 200 });
  } catch {
    return Response.json({ ok: false, error: "تعذر تحميل تذاكر الدعم" }, { status: 500 });
  }
}
