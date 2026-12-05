import Link from "next/link";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { redirect } from "next/navigation";
import { db } from "@/db";
import * as S from "@/db/schema";
import { and, asc, count, desc, eq, gte, inArray, lt, sum } from "drizzle-orm";
import { CLINIC_STAFF_ROLES, canAccessClinicSection, requireOrgContext } from "@/lib/rbac";
import { ForbiddenView } from "@/components/forbidden";
import { ClinicShell, Kpi, Card } from "@/components/clinicdash";
import { formatStatusAr, formatRoleAr, formatEgp } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return ["patients", "appointments", "calendar", "doctors", "invoices"].map((s) => ({ section: s }));
}

const META: Record<string, { ar: string; sAr: string; accent: string }> = {
  patients: { ar: "المرضى", sAr: "ملفات، بحث فوري، وكشف التكرار قبل الإنشاء.", accent: "#1a73e8" },
  appointments: { ar: "المواعيد", sAr: "حجز مانع للتعارض + قوائم انتظار وتذكيرات.", accent: "#1a73e8" },
  calendar: { ar: "جدول اليوم", sAr: "رؤية حية للعيادة: حضور، انتظار، وكشوفات.", accent: "#0e9f6e" },
  doctors: { ar: "الأطباء", sAr: "جداول، تخصصات، ورسوم كشف لكل فرع.", accent: "#7c3aed" },
  employees: { ar: "الموظفون", sAr: "استقبال، تمريض، ومحاسبة بصلاحيات دقيقة.", accent: "#64748b" },
  encounters: { ar: "الكشوفات", sAr: "قوالب تخصصية مع تصنيف طبي وتوقيع الطبيب.", accent: "#e11d48" },
  "medical-records": { ar: "السجلات الطبية", sAr: "سجل موحد لكل مريض.", accent: "#e11d48" },
  prescriptions: { ar: "الوصفات", sAr: "بناء منظم + طباعة عربي/إنجليزي.", accent: "#0284c7" },
  laboratory: { ar: "طلبات المعمل", sAr: "من الطلب حتى النتيجة المعتمدة.", accent: "#0891b2" },
  radiology: { ar: "الأشعة", sAr: "طلبات، تقارير، ومرفقات صور.", accent: "#475569" },
  services: { ar: "الخدمات", sAr: "كشوفات وإجراءات بأسعار الجنيه المصري.", accent: "#059669" },
  inventory: { ar: "المخزون", sAr: "دفعات، صلاحيات، وتنبيهات نواقص.", accent: "#ea580c" },
  pharmacy: { ar: "الصيدلية", sAr: "صرف مرتبط بالوصفة مع تتبع كامل.", accent: "#16a34a" },
  invoices: { ar: "الحسابات والفواتير", sAr: "فوترة، تحصيل جزئي، وإغلاق يومي.", accent: "#0e2f4d" },
  payments: { ar: "المدفوعات", sAr: "نقدي، شبكة، تحويل — بتسوية مؤكدة.", accent: "#059669" },
  expenses: { ar: "المصروفات", sAr: "تصنيف ومرفقات لكل جنيه خارج.", accent: "#dc2626" },
  accounts: { ar: "الحسابات", sAr: "خزائن وشفتات بتسوية صفرية.", accent: "#0e2f4d" },
  reports: { ar: "التقارير", sAr: "أداء الأطباء والفروع والمالية.", accent: "#7c3aed" },
  notifications: { ar: "الإشعارات", sAr: "رسائل نصية وتذكيرات وحملات توعية.", accent: "#f59e0b" },
  insurance: { ar: "التأمين", sAr: "شركات، مطالبات، وتسويات.", accent: "#0e7490" },
  branches: { ar: "الفروع", sAr: "الفروع المسجلة لهذه المؤسسة.", accent: "#4f46e5" },
  departments: { ar: "الأقسام", sAr: "تنظيم التخصصات داخل الفرع.", accent: "#4f46e5" },
  settings: { ar: "إعدادات العيادة", sAr: "الهوية، المواعيد، والقوالب.", accent: "#334155" },
  profile: { ar: "حسابي", sAr: "بيانات المالك والصلاحيات.", accent: "#334155" },
  "audit-logs": { ar: "سجل العمليات", sAr: "من فعل ماذا ومتى — غير قابل للتعديل.", accent: "#334155" },
  subscription: { ar: "الاشتراك", sAr: "الخطة الحالية وسجلات الفوترة.", accent: "#7c3aed" },
  clinic: { ar: "بيانات العيادة", sAr: "الهوية والفروع والتواصل.", accent: "#1a73e8" },
  roles: { ar: "الأدوار والنطاقات", sAr: "تحكم دقيق لكل شاشة.", accent: "#334155" },
};

const MANAGEMENT_ROLES = ["org_owner", "org_admin", "clinic_admin"];
const FINANCE_ROLES = [...MANAGEMENT_ROLES, "accountant"];
const CLINICAL_ROLES = [...MANAGEMENT_ROLES, "doctor"];

function EmptyState({ title, description, href, action }: {
  title: string;
  description: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
      <p className="font-black text-slate-700">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
      {href && action && (
        <Link href={href} className="mt-4 inline-flex rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-black text-white">
          {action}
        </Link>
      )}
    </div>
  );
}

export default async function Section({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const meta = META[section];
  if (!meta) notFound();
  const auth = await requireOrgContext(CLINIC_STAFF_ROLES);
  if (!auth.ok) redirect(`/login?next=/app/${section}`);
  if (!canAccessClinicSection(auth.data.membershipRole, section)) {
    return (
      <ForbiddenView
        role={auth.data.user.role}
        title="٤٠٣ — لا تملك صلاحية الوصول"
        message="لا تسمح صلاحيات حسابك في العيادة بفتح هذا القسم."
      />
    );
  }
  const membership = auth.data;
  const allowedRoles = section === "employees" || section === "branches" || section === "departments"
    || section === "settings" || section === "profile" || section === "clinic" || section === "roles"
    || section === "audit-logs" || section === "subscription"
    ? MANAGEMENT_ROLES
    : ["invoices", "payments", "expenses", "accounts"].includes(section)
      ? FINANCE_ROLES
      : ["encounters", "medical-records", "prescriptions", "laboratory", "radiology", "pharmacy", "insurance"].includes(section)
        ? CLINICAL_ROLES
        : ["reports"].includes(section)
          ? [...FINANCE_ROLES, "doctor"]
          : null;
  if (allowedRoles && !allowedRoles.includes(membership.membershipRole)) redirect("/app/dashboard");
  const doctorScope = membership.branchId
    ? and(eq(S.doctors.organizationId, membership.organizationId), eq(S.doctors.branchId, membership.branchId))
    : eq(S.doctors.organizationId, membership.organizationId);
  const invoiceScope = membership.branchId
    ? and(eq(S.invoices.organizationId, membership.organizationId), eq(S.invoices.branchId, membership.branchId))
    : eq(S.invoices.organizationId, membership.organizationId);
  const docs = await db.select({
    id: S.doctors.id,
    fullName: S.doctors.fullName,
    specialty: S.doctors.specialty,
    consultationFeeEgp: S.doctors.consultationFeeEgp,
  }).from(S.doctors).where(doctorScope).orderBy(asc(S.doctors.fullName)).limit(20);
  const patientScope = membership.membershipRole === "doctor"
    ? inArray(S.patients.id, db.select({ patientId: S.appointments.patientId }).from(S.appointments)
      .where(and(
        eq(S.appointments.organizationId, membership.organizationId),
        eq(S.appointments.doctorId, membership.doctorId ?? -1),
        ...(membership.branchId ? [eq(S.appointments.branchId, membership.branchId)] : []),
      )))
    : membership.branchId
      ? eq(S.patients.branchId, membership.branchId)
      : eq(S.patients.organizationId, membership.organizationId);
  const scopedPatientWhere = and(
    eq(S.patients.organizationId, membership.organizationId),
    patientScope,
  );
  const [pats, patientCountRows] = await Promise.all([
    db.select({ id: S.patients.id, patientCode: S.patients.patientCode, fullName: S.patients.fullName, phone: S.patients.phone })
      .from(S.patients).where(scopedPatientWhere).orderBy(desc(S.patients.id)).limit(20),
    db.select({ value: count() }).from(S.patients).where(scopedPatientWhere),
  ]);
  const patientCount = Number(patientCountRows[0]?.value ?? 0);
  const doctorCountRows = await db.select({ value: count() }).from(S.doctors).where(doctorScope);
  const doctorCount = Number(doctorCountRows[0]?.value ?? 0);
  const staffMembers = await db.select({
    userId: S.memberships.userId,
    fullName: S.users.fullName,
    role: S.memberships.role,
  }).from(S.memberships)
    .innerJoin(S.users, eq(S.memberships.userId, S.users.id))
    .where(and(
      eq(S.memberships.organizationId, membership.organizationId),
      ...(membership.branchId ? [eq(S.memberships.branchId, membership.branchId)] : []),
    ))
    .orderBy(asc(S.users.fullName))
    .limit(20);
  const appointmentScope = [eq(S.appointments.organizationId, membership.organizationId)];
  if (membership.branchId) appointmentScope.push(eq(S.appointments.branchId, membership.branchId));
  if (membership.membershipRole === "doctor") appointmentScope.push(eq(S.appointments.doctorId, membership.doctorId ?? -1));
  const appointments = await db.select({
    id: S.appointments.id,
    startsAt: S.appointments.startsAt,
    status: S.appointments.status,
    patientName: S.patients.fullName,
    doctorName: S.doctors.fullName,
  }).from(S.appointments)
    .leftJoin(S.patients, and(
      eq(S.appointments.patientId, S.patients.id),
      eq(S.appointments.organizationId, S.patients.organizationId),
    ))
    .leftJoin(S.doctors, and(
      eq(S.appointments.doctorId, S.doctors.id),
      eq(S.appointments.organizationId, S.doctors.organizationId),
    ))
    .where(and(...appointmentScope)).orderBy(desc(S.appointments.startsAt)).limit(20);
  const appointmentCountRows = await db.select({ value: count() }).from(S.appointments).where(and(...appointmentScope));
  const appointmentCount = Number(appointmentCountRows[0]?.value ?? 0);
  const appointmentStatuses = await db.select({ status: S.appointments.status, value: count() })
    .from(S.appointments).where(and(...appointmentScope)).groupBy(S.appointments.status).orderBy(asc(S.appointments.status));
  const invs = FINANCE_ROLES.includes(membership.membershipRole)
    ? await db.select({ id: S.invoices.id, number: S.invoices.number, totalEgp: S.invoices.totalEgp, paidEgp: S.invoices.paidEgp, status: S.invoices.status })
      .from(S.invoices).where(invoiceScope).orderBy(desc(S.invoices.id)).limit(20)
    : [];
  const [invoiceTotals, expensesTotals, invoiceCountRows] = FINANCE_ROLES.includes(membership.membershipRole)
    ? await Promise.all([
      db.select({ total: sum(S.invoices.totalEgp), paid: sum(S.invoices.paidEgp) }).from(S.invoices).where(invoiceScope),
      db.select({ total: sum(S.expenses.amountEgp) }).from(S.expenses).where(membership.branchId
        ? and(eq(S.expenses.organizationId, membership.organizationId), eq(S.expenses.branchId, membership.branchId))
        : eq(S.expenses.organizationId, membership.organizationId)),
      db.select({ value: count() }).from(S.invoices).where(invoiceScope),
    ])
    : [[{ total: null, paid: null }], [{ total: null }], [{ value: 0 }]];
  const expenseScope = membership.branchId
    ? and(eq(S.expenses.organizationId, membership.organizationId), eq(S.expenses.branchId, membership.branchId))
    : eq(S.expenses.organizationId, membership.organizationId);
  const transactionScope = [eq(S.transactions.organizationId, membership.organizationId)];
  if (membership.branchId) {
    transactionScope.push(inArray(S.transactions.invoiceId, db.select({ id: S.invoices.id }).from(S.invoices).where(invoiceScope)));
  }
  const [expenseRows, transactionRows, transactionTotals] = FINANCE_ROLES.includes(membership.membershipRole)
    ? await Promise.all([
      db.select({ id: S.expenses.id, category: S.expenses.category, description: S.expenses.description, amountEgp: S.expenses.amountEgp, spentAt: S.expenses.spentAt })
        .from(S.expenses).where(expenseScope).orderBy(desc(S.expenses.spentAt)).limit(20),
      db.select({ id: S.transactions.id, type: S.transactions.type, method: S.transactions.method, amountEgp: S.transactions.amountEgp, reference: S.transactions.reference, createdAt: S.transactions.createdAt, invoiceNumber: S.invoices.number })
        .from(S.transactions).leftJoin(S.invoices, eq(S.transactions.invoiceId, S.invoices.id))
        .where(and(...transactionScope)).orderBy(desc(S.transactions.createdAt)).limit(20),
      db.select({ total: sum(S.transactions.amountEgp) }).from(S.transactions).where(and(...transactionScope)),
    ])
    : [[], [], [{ total: null }]];
  const labConditions = [eq(S.labRequests.organizationId, membership.organizationId)];
  if (membership.membershipRole === "doctor") {
    labConditions.push(eq(S.labRequests.doctorId, membership.doctorId ?? -1));
  } else if (membership.branchId) {
    labConditions.push(inArray(S.labRequests.doctorId, db.select({ id: S.doctors.id }).from(S.doctors)
      .where(and(
        eq(S.doctors.organizationId, membership.organizationId),
        eq(S.doctors.branchId, membership.branchId),
      ))));
  }
  const labs = CLINICAL_ROLES.includes(membership.membershipRole)
    ? await db.select().from(S.labRequests)
    .where(and(...labConditions))
    .orderBy(desc(S.labRequests.id)).limit(12)
    : [];
  const radiologyRows = CLINICAL_ROLES.includes(membership.membershipRole)
    ? await db.select({ id: S.radiologyRequests.id, status: S.radiologyRequests.status, modality: S.radiologyRequests.modality, createdAt: S.radiologyRequests.createdAt })
      .from(S.radiologyRequests).where(and(
        eq(S.radiologyRequests.organizationId, membership.organizationId),
        ...(membership.membershipRole === "doctor" ? [eq(S.radiologyRequests.doctorId, membership.doctorId ?? -1)] : []),
        ...(membership.branchId && membership.membershipRole !== "doctor" ? [inArray(S.radiologyRequests.doctorId, db.select({ id: S.doctors.id }).from(S.doctors).where(and(
          eq(S.doctors.organizationId, membership.organizationId),
          eq(S.doctors.branchId, membership.branchId),
        )))] : []),
      )).orderBy(desc(S.radiologyRequests.id)).limit(12)
    : [];
  const [labCountRows, radiologyCountRows] = CLINICAL_ROLES.includes(membership.membershipRole)
    ? await Promise.all([
      db.select({ value: count() }).from(S.labRequests).where(and(...labConditions)),
      db.select({ value: count() }).from(S.radiologyRequests).where(and(
        eq(S.radiologyRequests.organizationId, membership.organizationId),
        ...(membership.membershipRole === "doctor" ? [eq(S.radiologyRequests.doctorId, membership.doctorId ?? -1)] : []),
        ...(membership.branchId && membership.membershipRole !== "doctor" ? [inArray(S.radiologyRequests.doctorId, db.select({ id: S.doctors.id }).from(S.doctors).where(and(
          eq(S.doctors.organizationId, membership.organizationId),
          eq(S.doctors.branchId, membership.branchId),
        )))] : []),
      )),
    ])
    : [[{ value: 0 }], [{ value: 0 }]];

  const [organizationRows, branchRows] = await Promise.all([
    db.select({ name: S.organizations.name }).from(S.organizations).where(eq(S.organizations.id, membership.organizationId)).limit(1),
    membership.branchId
      ? db.select({ name: S.branches.name }).from(S.branches).where(and(eq(S.branches.id, membership.branchId), eq(S.branches.organizationId, membership.organizationId))).limit(1)
      : Promise.resolve([]),
  ]);
  const [branchCountRows] = await db.select({ value: count() }).from(S.branches).where(and(
    eq(S.branches.organizationId, membership.organizationId),
    ...(membership.branchId ? [eq(S.branches.id, membership.branchId)] : []),
  ));

  let moduleRecordCount: number | null = null;
  const organizationId = membership.organizationId;
  switch (section) {
    case "employees": {
      const [row] = await db.select({ value: count() }).from(S.memberships).where(and(
        eq(S.memberships.organizationId, organizationId),
        ...(membership.branchId ? [eq(S.memberships.branchId, membership.branchId)] : []),
      ));
      moduleRecordCount = Number(row?.value ?? 0);
      break;
    }
    case "encounters":
    case "medical-records": {
      const [row] = await db.select({ value: count() }).from(S.encounters).where(and(
        eq(S.encounters.organizationId, organizationId),
        ...(membership.membershipRole === "doctor"
          ? [eq(S.encounters.doctorId, membership.doctorId ?? -1)]
          : membership.branchId
            ? [inArray(S.encounters.doctorId, db.select({ id: S.doctors.id }).from(S.doctors).where(doctorScope))]
            : []),
      ));
      moduleRecordCount = Number(row?.value ?? 0);
      break;
    }
    case "prescriptions": {
      const [row] = await db.select({ value: count() }).from(S.prescriptions).where(and(
        eq(S.prescriptions.organizationId, organizationId),
        ...(membership.membershipRole === "doctor"
          ? [eq(S.prescriptions.doctorId, membership.doctorId ?? -1)]
          : membership.branchId
            ? [inArray(S.prescriptions.doctorId, db.select({ id: S.doctors.id }).from(S.doctors).where(doctorScope))]
            : []),
      ));
      moduleRecordCount = Number(row?.value ?? 0);
      break;
    }
    case "services": {
      const [row] = await db.select({ value: count() }).from(S.services).where(eq(S.services.organizationId, organizationId));
      moduleRecordCount = Number(row?.value ?? 0);
      break;
    }
    case "inventory": {
      const [row] = await db.select({ value: count() }).from(S.products).where(eq(S.products.organizationId, organizationId));
      moduleRecordCount = Number(row?.value ?? 0);
      break;
    }
    case "payments":
    case "accounts": {
      const [row] = await db.select({ value: count() }).from(S.transactions).where(and(
        eq(S.transactions.organizationId, organizationId),
        ...(membership.branchId ? [inArray(S.transactions.invoiceId, db.select({ id: S.invoices.id }).from(S.invoices).where(invoiceScope))] : []),
      ));
      moduleRecordCount = Number(row?.value ?? 0);
      break;
    }
    case "notifications": {
      const [row] = await db.select({ value: count() }).from(S.notifications).where(and(
        eq(S.notifications.organizationId, organizationId),
        eq(S.notifications.userId, membership.user.id),
      ));
      moduleRecordCount = Number(row?.value ?? 0);
      break;
    }
    case "insurance": {
      const [row] = await db.select({ value: count() }).from(S.insuranceClaims).where(and(
        eq(S.insuranceClaims.organizationId, organizationId),
        ...(membership.branchId ? [inArray(S.insuranceClaims.patientId, db.select({ id: S.patients.id }).from(S.patients).where(scopedPatientWhere))] : []),
        ...(membership.membershipRole === "doctor"
          ? [inArray(S.insuranceClaims.patientId, db.select({ patientId: S.appointments.patientId }).from(S.appointments).where(and(
            eq(S.appointments.organizationId, organizationId),
            eq(S.appointments.doctorId, membership.doctorId ?? -1),
          )))]
          : []),
      ));
      moduleRecordCount = Number(row?.value ?? 0);
      break;
    }
    case "branches": {
      const [row] = await db.select({ value: count() }).from(S.branches).where(and(
        eq(S.branches.organizationId, organizationId),
        ...(membership.branchId ? [eq(S.branches.id, membership.branchId)] : []),
      ));
      moduleRecordCount = Number(row?.value ?? 0);
      break;
    }
    case "departments": {
      const [row] = await db.select({ value: count() }).from(S.departments).where(and(
        eq(S.departments.organizationId, organizationId),
        ...(membership.branchId ? [eq(S.departments.branchId, membership.branchId)] : []),
      ));
      moduleRecordCount = Number(row?.value ?? 0);
      break;
    }
    case "audit-logs": {
      const [row] = await db.select({ value: count() }).from(S.auditLogs).where(and(
        eq(S.auditLogs.organizationId, organizationId),
        ...(MANAGEMENT_ROLES.includes(membership.membershipRole) ? [] : [eq(S.auditLogs.userId, membership.user.id)]),
      ));
      moduleRecordCount = Number(row?.value ?? 0);
      break;
    }
    case "subscription": {
      const [row] = await db.select({ value: count() }).from(S.subscriptions).where(eq(S.subscriptions.organizationId, organizationId));
      moduleRecordCount = Number(row?.value ?? 0);
      break;
    }
  }

  const invoiceTotal = Number(invoiceTotals[0]?.total ?? 0);
  const collectedTotal = Number(invoiceTotals[0]?.paid ?? 0);
  const outstandingTotal = Math.max(0, invoiceTotal - collectedTotal);
  const expensesTotal = Number(expensesTotals[0]?.total ?? 0);
  const transactionTotal = Number(transactionTotals[0]?.total ?? 0);

  let body: ReactNode = null;
  let kpis: ReactNode = null;

  if (section === "patients") {
    kpis = (<div className="grid gap-4 md:grid-cols-3">
      <Kpi label="إجمالي الملفات" value={patientCount.toLocaleString("ar-EG")} unit="ملف" sub="ضمن نطاق صلاحيتك" />
    </div>);
    body = (<div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
      <Card title="سجل المرضى" sub="بحث + إضافة فورية" action={<span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-500">{patientCount.toLocaleString("ar-EG")} ملف</span>}>
        <form action="/api/v1/patients" method="post" className="mb-3 flex flex-wrap gap-2">
          <input name="fullName" required placeholder="اسم المريض الجديد…" className="min-w-[180px] flex-1 rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-blue-400" />
          <input name="phone" placeholder="الهاتف" className="w-36 rounded-xl border px-3 py-2.5 text-sm" />
          <button className="rounded-xl bg-[#1a73e8] px-5 py-2.5 text-sm font-black text-white">+ إضافة</button>
        </form>
        {pats.length ? <table className="w-full text-[13px]">
          <thead><tr className="text-[11px] text-slate-400"><th className="py-2 text-start">المريض</th><th>الهاتف</th><th>الكود</th><th>إجراء</th></tr></thead>
          <tbody>{pats.slice(0, 8).map((p) => (
            <tr key={p.id} className="border-t border-slate-100"><td className="py-2.5 font-black">{p.fullName}</td><td className="text-center font-mono text-[12px]" dir="ltr">{p.phone || "—"}</td><td className="text-center text-[12px] text-slate-500">{p.patientCode}</td><td className="text-center"><Link href="/app/encounters" className="rounded-lg bg-blue-50 px-3 py-1.5 text-[11px] font-black text-blue-700">ملف ←</Link></td></tr>
          ))}</tbody>
        </table> : <EmptyState title="لا يوجد مرضى حتى الآن." description="أضف أول مريض باستخدام النموذج أعلاه." />}
      </Card>
      <div className="grid gap-4">
        <Card title="إدارة ملفات المرضى"><p className="text-[13px] text-slate-500">تُعرض هنا الملفات التابعة للمؤسسة والفرع المسموحين لحسابك فقط.</p></Card>
        <Card title="تسجيل سريع"><p className="text-[13px] text-slate-500">أضف مريضًا جديدًا ثم يمكنك حجز موعد له.</p><Link href="/app/appointments" className="mt-3 block rounded-xl bg-slate-900 py-2.5 text-center text-sm font-black text-white">احجز موعدًا ←</Link></Card>
      </div>
    </div>);
  } else if (section === "appointments" || section === "calendar") {
    kpis = (<div className="grid gap-4 md:grid-cols-4">
      <Kpi label="إجمالي المواعيد" value={appointmentCount.toLocaleString("ar-EG")} unit="موعد" sub="ضمن نطاق صلاحيتك" dark />
      {appointmentStatuses.slice(0, 3).map((item) => <Kpi key={item.status} label={formatStatusAr(item.status)} value={Number(item.value).toLocaleString("ar-EG")} unit="موعد" />)}
    </div>);
    body = (<div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
      <Card title={section === "calendar" ? "جدول المواعيد" : "إدارة المواعيد"} sub="المواعيد الفعلية ضمن نطاق صلاحيتك" action={<Link href="/app/patients" className="rounded-xl bg-[#1a73e8] px-4 py-2 text-[12px] font-black text-white">+ حجز جديد</Link>}>
        <form action="/api/v1/appointments" method="post" className="mb-3 grid gap-2 rounded-2xl bg-slate-50 p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <input name="patientId" placeholder="معرّف المريض (مثال: 1)" className="rounded-xl border bg-white px-3 py-2.5 text-sm" />
          <input name="doctorId" placeholder="معرّف الطبيب (مثال: 1)" className="rounded-xl border bg-white px-3 py-2.5 text-sm" />
          <input name="startsAt" type="datetime-local" className="rounded-xl border bg-white px-3 py-2.5 text-sm" />
          <button className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-black text-white">حجز</button>
        </form>
        {appointments.length ? <div className="grid gap-2">
          {appointments.slice(0, 8).map((item) => (
            <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3">
              <span className="grid min-h-11 min-w-14 place-items-center rounded-xl bg-slate-900 px-2 text-center text-xs font-black text-white">{new Intl.DateTimeFormat("ar-EG", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Cairo" }).format(new Date(item.startsAt))}</span>
              <div><p className="text-[13.5px] font-black">{item.patientName || "—"}</p><p className="text-[11.5px] text-slate-400">{item.doctorName || "—"}</p></div>
              <span className="ms-auto rounded-full bg-blue-100 px-3 py-1 text-[11px] font-black text-blue-700">{formatStatusAr(item.status)}</span>
            </div>
          ))}
        </div> : <EmptyState title="لا توجد مواعيد مسجلة." description="أنشئ أول موعد باستخدام النموذج أعلاه." />}
      </Card>
      <div className="grid gap-4">
        <Card title="حالات المواعيد">{appointmentStatuses.length ? <div className="flex flex-wrap gap-2 text-[12px] font-black">{appointmentStatuses.map((item) => <span key={item.status} className="rounded-full bg-slate-100 px-3 py-1.5">{formatStatusAr(item.status)}: {Number(item.value).toLocaleString("ar-EG")}</span>)}</div> : <EmptyState title="لا توجد حالات مواعيد مسجلة." description="ستظهر الحالات بعد إضافة المواعيد." />}</Card>
        <Card title="التذكيرات"><p className="text-sm text-slate-500">ستظهر هنا التذكيرات المسجلة عند تفعيلها.</p></Card>
      </div>
    </div>);
  } else if (section === "doctors" || section === "employees") {
    kpis = (<div className="grid gap-4 md:grid-cols-3">
      <Kpi label={section === "doctors" ? "إجمالي الأطباء" : "إجمالي الفريق"} value={(section === "doctors" ? doctorCount : moduleRecordCount ?? 0).toLocaleString("ar-EG")} sub="ضمن نطاق المؤسسة والفرع" dark />
    </div>);
    body = section === "doctors"
      ? docs.length ? (<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {docs.map((doctor) => <Card key={doctor.id} title={doctor.fullName} sub={doctor.specialty || "—"}>
          <p className="text-[12px] text-slate-500">رسوم الكشف: {doctor.consultationFeeEgp ?? "—"} ج.م</p>
        </Card>)}
      </div>) : <EmptyState title="لا يوجد أطباء مسجلون في هذا النطاق." description="يمكن إضافة طبيب من قسم الفريق." />
      : staffMembers.length ? <Card title="أعضاء الفريق"><div className="grid gap-2">
        {staffMembers.map((staff) => <div key={staff.userId} className="flex justify-between rounded-xl bg-slate-50 p-3 text-sm"><span>{staff.fullName}</span><span className="text-slate-500">{formatRoleAr(staff.role)}</span></div>)}
      </div></Card> : <EmptyState title="لا يوجد موظفون مسجلون في هذا النطاق." description="أضف أول عضو فريق إلى المؤسسة." />;
  } else if (section === "invoices" || section === "payments" || section === "expenses" || section === "accounts") {
    kpis = (<div className="grid gap-4 md:grid-cols-4">
      <Kpi label="إجمالي الفواتير" value={Number(invoiceCountRows[0]?.value ?? 0).toLocaleString("ar-EG")} unit="فاتورة" sub="ضمن نطاق صلاحيتك" dark />
      <Kpi label="المحصّل" value={collectedTotal.toLocaleString("ar-EG")} unit="ج.م" />
      <Kpi label="المستحقات" value={outstandingTotal.toLocaleString("ar-EG")} unit="ج.م" />
      <Kpi label="المصروفات" value={expensesTotal.toLocaleString("ar-EG")} unit="ج.م" />
    </div>);
    body = (<div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
      <Card title={section === "invoices" ? "الفواتير الأخيرة" : section === "expenses" ? "المصروفات الأخيرة" : "المعاملات الأخيرة"} action={section === "invoices" ? <Link href="/app/patients" className="rounded-xl bg-slate-900 px-4 py-2 text-[12px] font-black text-white">+ فاتورة</Link> : undefined}>
        {section === "invoices" && <form action="/api/v1/invoices" method="post" className="mb-3 flex flex-wrap gap-2">
          <input name="item" placeholder="البند (كشف، تنظيف…)" className="min-w-[160px] flex-1 rounded-xl border px-3 py-2.5 text-sm" />
          <input name="totalEgp" placeholder="جنيه مصري" className="w-28 rounded-xl border px-3 py-2.5 text-sm" />
          <button className="rounded-xl bg-[#1a73e8] px-5 py-2.5 text-sm font-black text-white">إصدار</button>
        </form>}
        {section === "invoices" ? invs.length ? <table className="w-full text-[13px]">
          <thead><tr className="text-[11px] text-slate-400"><th className="py-2 text-start">رقم الفاتورة</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
          <tbody>{invs.slice(0, 6).map((invoice) => (
            <tr key={invoice.id} className="border-t border-slate-100"><td className="py-2.5 font-mono font-black" dir="ltr">{invoice.number}</td><td className="text-center font-black">{formatEgp(invoice.totalEgp)}</td><td className="text-center"><span className={`rounded-full px-3 py-1 text-[11px] font-black ${invoice.status === "paid" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{formatStatusAr(invoice.status)}</span></td></tr>
          ))}</tbody>
        </table> : <EmptyState title="لا توجد فواتير مسجلة حتى الآن." description="أنشئ فاتورة عند تسجيل أول خدمة." />
          : section === "expenses" ? expenseRows.length ? <div className="grid gap-2">{expenseRows.slice(0, 8).map((expense) => <div key={expense.id} className="flex justify-between gap-3 rounded-xl border p-3 text-sm"><span><strong>{expense.category}</strong>{expense.description && <span className="block text-xs text-slate-500">{expense.description}</span>}</span><span>{formatEgp(expense.amountEgp)}</span></div>)}</div> : <EmptyState title="لا توجد مصروفات مسجلة." description="ستظهر المصروفات بعد إضافتها." />
            : transactionRows.length ? <div className="grid gap-2">{transactionRows.slice(0, 8).map((transaction) => <div key={transaction.id} className="flex justify-between gap-3 rounded-xl border p-3 text-sm"><span><strong>{formatStatusAr(transaction.type)}</strong><span className="block text-xs text-slate-500">{formatStatusAr(transaction.method)} · {transaction.invoiceNumber || transaction.reference || `#${transaction.id}`}</span></span><span>{formatEgp(transaction.amountEgp)}</span></div>)}</div> : <EmptyState title="لا توجد معاملات مسجلة." description="ستظهر المعاملات بعد تسجيل تحصيل أو تسوية." />}
      </Card>
      <div className="grid gap-4">
        <Card title="ملخص مالي"><p className="text-[13px] text-slate-500">المحصّل حسب الفواتير: {collectedTotal.toLocaleString("ar-EG")} ج.م</p><p className="mt-1 text-[13px] text-slate-500">المعاملات المسجلة: {transactionTotal.toLocaleString("ar-EG")} ج.م</p><p className="mt-1 text-[13px] text-slate-500">المصروفات: {expensesTotal.toLocaleString("ar-EG")} ج.م</p></Card>
        <Card title="إضافة معاملة"><p className="text-sm text-slate-500">أضف فاتورة أو مصروفًا من القسم المناسب لتحديث الملخص.</p></Card>
      </div>
    </div>);
  } else if (section === "laboratory" || section === "radiology") {
    kpis = (<div className="grid gap-4 md:grid-cols-3">
      <Kpi label="إجمالي الطلبات" value={Number((section === "laboratory" ? labCountRows : radiologyCountRows)[0]?.value ?? 0).toLocaleString("ar-EG")} sub="ضمن نطاق صلاحيتك" dark />
    </div>);
    body = (<div className="grid gap-4 xl:grid-cols-2">
      <Card title={section === "laboratory" ? "دورة المعمل" : "دورة الأشعة"} sub="طلب ← سحب ← نتيجة ← اعتماد">
        <div className="grid gap-2">{["طلب الطبيب من الكشف", "تأكيد الاستقبال + الدفع", "سحب العينة / جدولة الفحص", "إدخال النتيجة + مراجعة", "اعتماد + إشعار المريض"].map((s, i) => (
          <p key={s} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 text-[13px] font-bold"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#1a73e8] text-[12px] font-black text-white">{i + 1}</span>{s}</p>
        ))}</div>
      </Card>
      <Card title="طلبات اليوم">
        {(section === "laboratory" ? labs.length > 0 : radiologyRows.length > 0)
          ? <div className="grid gap-2">{(section === "laboratory" ? labs.slice(0, 5).map((item) => ({ id: item.id, label: `طلب #${item.id}`, status: item.status })) : radiologyRows.slice(0, 5).map((item) => ({ id: item.id, label: item.modality || `طلب #${item.id}`, status: item.status }))).map((item) => (
            <div key={item.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-[13px] font-bold"><span>{item.label}</span><span className="ms-auto rounded-full bg-blue-50 px-3 py-1 text-[11px] font-black text-blue-700">{formatStatusAr(item.status)}</span></div>
          ))}</div>
          : <EmptyState title={section === "laboratory" ? "لا توجد طلبات معمل مسجلة." : "لا توجد طلبات أشعة مسجلة."} description="ستظهر الطلبات بعد تسجيلها من ملف المريض." />}
      </Card>
    </div>);
  } else if (section === "reports") {
    kpis = <div className="grid gap-4 md:grid-cols-3">
      <Kpi label="المرضى" value={patientCount.toLocaleString("ar-EG")} unit="ملف" />
      <Kpi label="المواعيد" value={appointmentCount.toLocaleString("ar-EG")} unit="موعد" dark />
      {FINANCE_ROLES.includes(membership.membershipRole) && <Kpi label="المحصّل" value={collectedTotal.toLocaleString("ar-EG")} unit="ج.م" />}
    </div>;
    body = <div className="grid gap-4 md:grid-cols-2">
      <Card title="ملخص النشاط"><p className="text-sm text-slate-600">المرضى: {patientCount} · المواعيد: {appointmentCount} · الأطباء: {doctorCount}</p></Card>
      {FINANCE_ROLES.includes(membership.membershipRole) && <Card title="ملخص مالي"><p className="text-sm text-slate-600">إجمالي الفواتير: {invoiceTotal.toLocaleString("ar-EG")} ج.م · المحصّل: {collectedTotal.toLocaleString("ar-EG")} ج.م · المصروفات: {expensesTotal.toLocaleString("ar-EG")} ج.م</p></Card>}
    </div>;
  } else {
    if (moduleRecordCount !== null) {
      kpis = <div className="grid gap-4 md:grid-cols-3"><Kpi label={meta.ar} value={moduleRecordCount.toLocaleString("ar-EG")} sub="السجلات في نطاق صلاحيتك" dark /></div>;
      body = moduleRecordCount ? <EmptyState title={`عدد السجلات: ${moduleRecordCount}.`} description={`هذا هو إجمالي السجلات في قسم ${meta.ar} ضمن نطاق صلاحيتك.`} /> : <EmptyState title={`لا توجد سجلات في قسم ${meta.ar} حتى الآن.`} description="ستظهر هنا البيانات بعد إضافتها." />;
    } else {
      body = <EmptyState title={`لا توجد إحصائيات مرتبطة بقسم ${meta.ar} حتى الآن.`} description="لم يتم تسجيل بيانات لهذا القسم." />;
    }
  }

  return (
    <ClinicShell
      active={section}
      userName={membership.user.fullName}
      organizationName={organizationRows[0]?.name ?? "العيادة"}
      branchCount={Number(branchCountRows?.value ?? 0)}
    >
      {/* unique bilingual hero per section */}
      <div className="relative overflow-hidden rounded-2xl p-6 text-white shadow-lg" style={{ background: `linear-gradient(120deg, #0e2f4d, ${meta.accent})` }}>
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.5) 1px, transparent 1px)", backgroundSize: "18px 18px" }} />
        <div className="relative flex flex-wrap items-center gap-4">
          <div>
            <p className="text-[11px] font-black text-white/60">{organizationRows[0]?.name ?? "العيادة"} · {branchRows[0]?.name ?? "الفرع"}</p>
            <h1 className="mt-1 text-2xl font-black lg:text-3xl">{meta.ar}</h1>
            <p className="mt-1 max-w-xl text-[13px] text-white/80">{meta.sAr}</p>
          </div>
          <div className="ms-auto flex gap-2">
            <Link href="/app/dashboard" className="rounded-xl bg-white px-4 py-2.5 text-[12px] font-black text-slate-900">لوحة التحكم</Link>
            <span className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-[12px] font-black">تصدير البيانات</span>
          </div>
        </div>
      </div>
      {kpis}
      {body}
      {/* related strip */}
      <Card title="أقسام مرتبطة" sub="تنقل سريع بنفس الهوية">
        <div className="flex flex-wrap gap-2">
          {[["patients", "المرضى"], ["appointments", "المواعيد"], ["doctors", "الأطباء"], ["invoices", "الحسابات"], ["reports", "التقارير"], ["laboratory", "المعمل"]].filter(([s]) => s !== section).map(([s, ar]) => (
            <Link key={s} href={`/app/${s}`} className="rounded-full border px-4 py-2 text-[12.5px] font-black hover:border-blue-400 hover:text-blue-700">{ar} ←</Link>
          ))}
        </div>
      </Card>
    </ClinicShell>
  );
}
