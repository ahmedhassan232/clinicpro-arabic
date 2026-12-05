import { asc } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { plans } from "@/db/schema";
import { requirePlatformAdmin } from "@/lib/rbac";
import { sameOriginMutationAllowed } from "@/lib/auth";

const createPlanSchema = z.object({
  name: z.string().trim().min(2, "اسم الخطة مطلوب").max(128),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/, "يجب أن يتكون المعرّف من أحرف إنجليزية صغيرة وأرقام وشرطات فقط"),
  monthly: z.coerce.number().min(0).max(1000000).default(0),
  annual: z.coerce.number().min(0).max(10000000).default(0),
  doctors: z.coerce.number().int().min(1).max(10000).default(5),
  branches: z.coerce.number().int().min(1).max(10000).default(1),
  features: z.array(z.string()).default([]),
});

export async function GET() {
  try {
    const rows = await db.select().from(plans).orderBy(asc(plans.sortOrder));
    return Response.json({ ok: true, data: rows }, { status: 200 });
  } catch {
    return Response.json({ ok: false, error: "تعذر تحميل الخطط" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!sameOriginMutationAllowed(req)) {
      return Response.json({ ok: false, error: "مصدر الطلب غير مسموح به" }, { status: 403 });
    }
    const auth = await requirePlatformAdmin();
    if (!auth.ok) {
      return Response.json({ ok: false, error: auth.error }, { status: auth.status });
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

    const parsed = createPlanSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { ok: false, error: parsed.error.issues[0]?.message || "بيانات الخطة غير صحيحة" },
        { status: 400 },
      );
    }

    const [created] = await db
      .insert(plans)
      .values({
        slug: parsed.data.slug,
        name: parsed.data.name,
        priceMonthlyEgp: String(parsed.data.monthly),
        priceAnnualEgp: String(parsed.data.annual),
        maxDoctors: parsed.data.doctors,
        maxBranches: parsed.data.branches,
        features: parsed.data.features,
      })
      .returning();

    if (!isJson) {
      return Response.redirect(new URL("/admin/plans?created=1", req.url), 303);
    }
    return Response.json({ ok: true, data: created }, { status: 201 });
  } catch {
    return Response.json({ ok: false, error: "تعذر إنشاء الخطة" }, { status: 500 });
  }
}
