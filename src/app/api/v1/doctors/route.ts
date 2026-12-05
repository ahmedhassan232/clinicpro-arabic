import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { doctors } from "@/db/schema";
import {
  CLINIC_ADMIN_ROLES,
  PATIENT_ROLES,
  requireOrgContext,
} from "@/lib/rbac";
import { sameOriginMutationAllowed } from "@/lib/auth";

const createDoctorSchema = z.object({
  fullName: z.string().trim().min(2, "اسم الطبيب مطلوب").max(255),
  specialty: z.string().trim().max(128).optional(),
  phone: z.string().trim().max(32).optional(),
  fee: z.coerce.number().min(0).max(100000).optional(),
});

export async function GET(req: Request) {
  try {
    const auth = await requireOrgContext([
      ...CLINIC_ADMIN_ROLES,
      "branch_manager",
      "doctor",
      "receptionist",
      "staff",
      ...PATIENT_ROLES,
    ]);
    if (!auth.ok) {
      return Response.json({ ok: false, error: auth.error }, { status: auth.status });
    }

    const url = new URL(req.url);
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();

    const scope = auth.data.branchId
      ? and(
          eq(doctors.organizationId, auth.data.organizationId),
          eq(doctors.branchId, auth.data.branchId),
        )
      : eq(doctors.organizationId, auth.data.organizationId);

    let rows = await db
      .select({
        id: doctors.id,
        fullName: doctors.fullName,
        specialty: doctors.specialty,
        branchId: doctors.branchId,
        consultationFeeEgp: doctors.consultationFeeEgp,
        rating: doctors.rating,
      })
      .from(doctors)
      .where(scope)
      .orderBy(desc(doctors.id))
      .limit(50);

    if (q) {
      rows = rows.filter((d) => (d.fullName || "").toLowerCase().includes(q));
    }

    return Response.json({ ok: true, data: rows }, { status: 200 });
  } catch {
    return Response.json({ ok: false, error: "تعذر تحميل الأطباء" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!sameOriginMutationAllowed(req)) {
      return Response.json({ ok: false, error: "مصدر الطلب غير مسموح به" }, { status: 403 });
    }

    const auth = await requireOrgContext(CLINIC_ADMIN_ROLES);
    if (!auth.ok) {
      return Response.json({ ok: false, error: auth.error }, { status: auth.status });
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return Response.json({ ok: false, error: "بيانات الطلب غير صحيحة" }, { status: 400 });
    }

    const parsed = createDoctorSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { ok: false, error: parsed.error.issues[0]?.message || "بيانات الطبيب غير صحيحة" },
        { status: 400 },
      );
    }

    const [created] = await db
      .insert(doctors)
      .values({
        organizationId: auth.data.organizationId,
        branchId: auth.data.branchId,
        fullName: parsed.data.fullName,
        specialty: parsed.data.specialty || null,
        phone: parsed.data.phone || null,
        consultationFeeEgp: String(parsed.data.fee ?? 400),
      })
      .returning();

    return Response.json({ ok: true, data: created }, { status: 201 });
  } catch {
    return Response.json({ ok: false, error: "تعذر إنشاء ملف الطبيب" }, { status: 500 });
  }
}
