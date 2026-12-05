import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { invoices, patients } from "@/db/schema";
import {
  CLINIC_ADMIN_ROLES,
  PATIENT_ROLES,
  requireOrgContext,
} from "@/lib/rbac";
import { sameOriginMutationAllowed } from "@/lib/auth";

const INVOICE_READ_ROLES = [...CLINIC_ADMIN_ROLES, "branch_manager", "accountant", ...PATIENT_ROLES];
const INVOICE_WRITE_ROLES = [...CLINIC_ADMIN_ROLES, "branch_manager", "accountant"] as const;

const createInvoiceSchema = z.object({
  item: z.string().trim().min(1, "بيان الفاتورة مطلوب").max(255),
  totalEgp: z.coerce.number().positive("يجب أن يكون المبلغ أكبر من صفر").max(1000000),
  patientId: z.preprocess(
    (value) => value === "" ? undefined : value,
    z.coerce.number().int().positive().optional(),
  ),
});

export async function GET() {
  try {
    const auth = await requireOrgContext(INVOICE_READ_ROLES);
    if (!auth.ok) {
      return Response.json({ ok: false, error: auth.error }, { status: auth.status });
    }

    const conditions = [eq(invoices.organizationId, auth.data.organizationId)];
    if (auth.data.branchId) conditions.push(eq(invoices.branchId, auth.data.branchId));
    if (auth.data.user.role === "patient") {
      if (!auth.data.patientId) {
        return Response.json({ ok: true, data: [] }, { status: 200 });
      }
      conditions.push(eq(invoices.patientId, auth.data.patientId));
    }

    const rows = await db
      .select()
      .from(invoices)
      .where(and(...conditions))
      .orderBy(desc(invoices.id))
      .limit(50);

    return Response.json({ ok: true, data: rows }, { status: 200 });
  } catch {
    return Response.json({ ok: false, error: "تعذر تحميل الفواتير" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    if (!sameOriginMutationAllowed(req)) {
      return Response.json({ ok: false, error: "مصدر الطلب غير مسموح به" }, { status: 403 });
    }

    const auth = await requireOrgContext(INVOICE_WRITE_ROLES);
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

    const parsed = createInvoiceSchema.safeParse(rawBody);
    if (!parsed.success) {
      return Response.json(
        { ok: false, error: parsed.error.issues[0]?.message || "بيانات الفاتورة غير صحيحة" },
        { status: 400 },
      );
    }

    let validPatientId: number | null = null;
    if (parsed.data.patientId) {
      const [pat] = await db
        .select({ id: patients.id })
        .from(patients)
        .where(
          and(
            eq(patients.id, parsed.data.patientId),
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
      validPatientId = pat.id;
    }

    const total = parsed.data.totalEgp;
    const [created] = await db
      .insert(invoices)
      .values({
        organizationId: auth.data.organizationId,
        branchId: auth.data.branchId,
        patientId: validPatientId,
        number: "INV-" + Date.now().toString(36).toUpperCase(),
        items: [{ name: parsed.data.item, price: total }],
        subtotalEgp: String(total),
        totalEgp: String(total),
        status: "unpaid",
      })
      .returning();

    if (!isJson) {
      return Response.redirect(new URL("/app/invoices?created=1", req.url), 303);
    }
    return Response.json({ ok: true, data: created }, { status: 201 });
  } catch {
    return Response.json({ ok: false, error: "تعذر إنشاء الفاتورة" }, { status: 500 });
  }
}
