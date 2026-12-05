import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { appointments, doctors, patients } from "@/db/schema";
import {
  CLINIC_ADMIN_ROLES,
  PATIENT_ROLES,
  requireOrgContext,
} from "@/lib/rbac";
import { sameOriginMutationAllowed } from "@/lib/auth";

const createAppointmentSchema = z.object({
  doctorId: z.coerce.number().int().positive("معرّف الطبيب صحيح مطلوب"),
  patientId: z.coerce.number().int().positive().optional(),
  startsAt: z.string().optional(),
  durationMinutes: z.coerce.number().int().min(5).max(240).default(20),
  notes: z.string().trim().max(1000).optional(),
});

const APPOINTMENT_ROLES = [...CLINIC_ADMIN_ROLES, "branch_manager", "doctor", "receptionist", "staff"] as const;

export async function GET() {
  try {
    const auth = await requireOrgContext([...APPOINTMENT_ROLES, ...PATIENT_ROLES]);
    if (!auth.ok) {
      return Response.json({ ok: false, error: auth.error }, { status: auth.status });
    }

    const conditions = [eq(appointments.organizationId, auth.data.organizationId)];
    if (auth.data.branchId) conditions.push(eq(appointments.branchId, auth.data.branchId));
    if (auth.data.user.role === "patient") {
      if (!auth.data.patientId) {
        return Response.json({ ok: true, data: [] }, { status: 200 });
      }
      conditions.push(eq(appointments.patientId, auth.data.patientId));
    } else if (auth.data.membershipRole === "doctor") {
      if (!auth.data.doctorId) return Response.json({ ok: true, data: [] }, { status: 200 });
      conditions.push(eq(appointments.doctorId, auth.data.doctorId));
    }

    const rows = await db
      .select()
      .from(appointments)
      .where(and(...conditions))
      .orderBy(desc(appointments.startsAt))
      .limit(50);

    return Response.json({ ok: true, data: rows }, { status: 200 });
  } catch {
    return Response.json({ ok: false, error: "تعذر تحميل المواعيد" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!sameOriginMutationAllowed(req)) {
      return Response.json({ ok: false, error: "مصدر الطلب غير مسموح به" }, { status: 403 });
    }

    const auth = await requireOrgContext([...APPOINTMENT_ROLES, ...PATIENT_ROLES]);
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

    const parsed = createAppointmentSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { ok: false, error: parsed.error.issues[0]?.message || "بيانات الموعد غير صحيحة" },
        { status: 400 },
      );
    }

    const targetPatientId =
      auth.data.user.role === "patient"
        ? auth.data.patientId
        : parsed.data.patientId;

    if (!targetPatientId) {
      return Response.json(
        { ok: false, error: "معرّف المريض صحيح مطلوب" },
        { status: 400 },
      );
    }

    // Tenant isolation: verify both doctor and patient belong to caller's organization
    const [doc] = await db
      .select({ id: doctors.id, branchId: doctors.branchId })
      .from(doctors)
      .where(and(
        eq(doctors.id, parsed.data.doctorId),
        eq(doctors.organizationId, auth.data.organizationId),
        ...(auth.data.branchId ? [eq(doctors.branchId, auth.data.branchId)] : []),
        ...(auth.data.membershipRole === "doctor" ? [eq(doctors.userId, auth.data.user.id)] : []),
      ))
      .limit(1);

    if (!doc) {
      return Response.json(
        { ok: false, error: "الطبيب غير موجود في عيادتك" },
        { status: 404 },
      );
    }

    const [pat] = await db
      .select({ id: patients.id })
      .from(patients)
      .where(
        and(
          eq(patients.id, targetPatientId),
          eq(patients.organizationId, auth.data.organizationId),
          ...(auth.data.branchId ? [eq(patients.branchId, auth.data.branchId)] : []),
        ),
      )
      .limit(1);

    if (!pat) {
      return Response.json(
        { ok: false, error: "المريض غير موجود في عيادتك" },
        { status: 404 },
      );
    }

    const startsAt = parsed.data.startsAt
      ? new Date(parsed.data.startsAt)
      : new Date(Date.now() + 3600000);
    if (Number.isNaN(startsAt.getTime())) {
      return Response.json({ ok: false, error: "تاريخ الموعد غير صالح" }, { status: 400 });
    }
    const endsAt = new Date(startsAt.getTime() + parsed.data.durationMinutes * 60000);

    const existing = await db
      .select({
        startsAt: appointments.startsAt,
        endsAt: appointments.endsAt,
        status: appointments.status,
      })
      .from(appointments)
      .where(
        and(
          eq(appointments.organizationId, auth.data.organizationId),
          eq(appointments.doctorId, doc.id),
        ),
      )
      .limit(100);

    const overlap = existing.some((a) => {
      if (["cancelled", "no_show"].includes(a.status)) return false;
      const s = new Date(a.startsAt).getTime();
      const e = new Date(a.endsAt).getTime();
      return startsAt.getTime() < e && endsAt.getTime() > s;
    });

    if (overlap) {
      return Response.json(
        { ok: false, error: "هذا الموعد يتعارض مع موعد قائم للطبيب" },
        { status: 409 },
      );
    }

    const [created] = await db
      .insert(appointments)
      .values({
        organizationId: auth.data.organizationId,
        branchId: auth.data.branchId ?? doc.branchId,
        doctorId: doc.id,
        patientId: pat.id,
        startsAt,
        endsAt,
        status: "pending",
        notes: parsed.data.notes || null,
      })
      .returning();

    if (!isJson) {
      return Response.redirect(new URL("/app/appointments?created=1", req.url), 303);
    }
    return Response.json({ ok: true, data: created }, { status: 201 });
  } catch {
    return Response.json({ ok: false, error: "تعذر إنشاء الموعد" }, { status: 500 });
  }
}
