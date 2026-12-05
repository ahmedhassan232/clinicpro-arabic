import { randomBytes } from "node:crypto";
import { and, desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { appointments, patients } from "@/db/schema";
import { sameOriginMutationAllowed } from "@/lib/auth";
import { CLINIC_STAFF_ROLES, requireOrgContext } from "@/lib/rbac";

const createPatientSchema = z.object({
  fullName: z.string().trim().min(2, "اسم المريض مطلوب").max(255),
  phone: z.string().trim().max(32).optional(),
  gender: z.string().trim().max(16).optional(),
  city: z.string().trim().max(128).optional(),
});

export async function GET(req: Request) {
  try {
    const auth = await requireOrgContext(CLINIC_STAFF_ROLES);
    if (!auth.ok) {
      return Response.json({ ok: false, error: auth.error }, { status: auth.status });
    }

    const url = new URL(req.url);
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();

    let condition = auth.data.branchId
      ? and(
          eq(patients.organizationId, auth.data.organizationId),
          eq(patients.branchId, auth.data.branchId),
        )
      : eq(patients.organizationId, auth.data.organizationId);
    if (auth.data.membershipRole === "doctor") {
      condition = auth.data.doctorId
        ? and(condition, inArray(patients.id, db.select({ patientId: appointments.patientId }).from(appointments)
            .where(and(
              eq(appointments.organizationId, auth.data.organizationId),
              eq(appointments.doctorId, auth.data.doctorId),
              ...(auth.data.branchId ? [eq(appointments.branchId, auth.data.branchId)] : []),
            ))),
        )!
        : eq(patients.id, -1);
    }

    let rows = await db
      .select()
      .from(patients)
      .where(condition)
      .orderBy(desc(patients.id))
      .limit(50);

    if (q) {
      rows = rows.filter(
        (p) =>
          (p.fullName || "").toLowerCase().includes(q) ||
          (p.phone || "").includes(q) ||
          (p.patientCode || "").toLowerCase().includes(q),
      );
    }

    return Response.json({ ok: true, data: rows }, { status: 200 });
  } catch {
    return Response.json({ ok: false, error: "تعذر تحميل المرضى" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!sameOriginMutationAllowed(req)) {
      return Response.json({ ok: false, error: "مصدر الطلب غير مسموح به" }, { status: 403 });
    }
    const auth = await requireOrgContext(["org_owner", "org_admin", "clinic_admin", "branch_manager", "doctor", "receptionist", "staff"]);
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

    const parsed = createPatientSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { ok: false, error: parsed.error.issues[0]?.message || "بيانات المريض غير صحيحة" },
        { status: 400 },
      );
    }

    const [created] = await db
      .insert(patients)
      .values({
        organizationId: auth.data.organizationId,
        branchId: auth.data.branchId,
        patientCode: `PT-${randomBytes(8).toString("hex").toUpperCase()}`,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone || null,
        gender: parsed.data.gender || null,
        city: parsed.data.city || null,
      })
      .returning();

    if (!isJson) {
      return Response.redirect(new URL("/app/patients?created=1", req.url), 303);
    }
    return Response.json({ ok: true, data: created }, { status: 201 });
  } catch {
    return Response.json({ ok: false, error: "تعذر إنشاء ملف المريض" }, { status: 500 });
  }
}
