import Link from "next/link";
import { redirect } from "next/navigation";
import { and, asc, count, desc, eq, gte, inArray, lt, sum } from "drizzle-orm";
import { db } from "@/db";
import * as S from "@/db/schema";
import { canAccessClinicSection, CLINIC_STAFF_ROLES, requireOrgContext } from "@/lib/rbac";
import { ClinicShell, Card, Kpi, WelcomeBanner } from "@/components/clinicdash";
import { getTimeZoneDayRange, getTimeZoneWeekRange } from "@/lib/time-zone";
import { arabicLabel } from "@/lib/utils";
import { formatSpecialtyAr } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "لوحة التحكم — كلينيك برو" };

function money(value: string | null | undefined): string {
  return Number(value || 0).toLocaleString("ar-EG", { maximumFractionDigits: 2 });
}

function formatTime(value: Date): string {
  return new Intl.DateTimeFormat("ar-EG", {
    timeZone: "Africa/Cairo",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);
}

function formatDateTime(value: Date): string {
  return new Intl.DateTimeFormat("ar-EG", {
    timeZone: "Africa/Cairo",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

function arabicStatus(status: string): string {
  return ({
    confirmed: "مؤكد", pending: "قيد الانتظار", completed: "مكتمل", cancelled: "ملغي",
    paid: "مدفوع", unpaid: "غير مدفوع", active: "نشط", trial: "تجريبي",
  } as Record<string, string>)[status?.toLowerCase()] || arabicLabel(status);
}

export default async function Dashboard() {
  const auth = await requireOrgContext(CLINIC_STAFF_ROLES);
  if (!auth.ok) redirect("/login?next=/app/dashboard");

  const membership = auth.data;
  const [organization] = await db.select({
    name: S.organizations.name,
    timezone: S.organizations.timezone,
  }).from(S.organizations).where(eq(S.organizations.id, membership.organizationId)).limit(1);
  const timezone = organization?.timezone || "Africa/Cairo";
  const { start: todayStart, end: tomorrowStart } = getTimeZoneDayRange(new Date(), timezone);
  const { start: weekStart } = getTimeZoneWeekRange(new Date(), timezone);
  const [branchTotal] = await db.select({ value: count() }).from(S.branches).where(and(
    eq(S.branches.organizationId, membership.organizationId),
    ...(membership.branchId ? [eq(S.branches.id, membership.branchId)] : []),
  ));

  const doctorScope = [eq(S.doctors.organizationId, membership.organizationId)];
  if (membership.branchId) doctorScope.push(eq(S.doctors.branchId, membership.branchId));

  const appointmentScope = [eq(S.appointments.organizationId, membership.organizationId)];
  if (membership.branchId) appointmentScope.push(eq(S.appointments.branchId, membership.branchId));
  if (membership.membershipRole === "doctor") {
    appointmentScope.push(eq(S.appointments.doctorId, membership.doctorId ?? -1));
  }

  const patientScope = membership.membershipRole === "doctor"
    ? inArray(S.patients.id, db.select({ patientId: S.appointments.patientId })
      .from(S.appointments)
      .where(and(
        eq(S.appointments.organizationId, membership.organizationId),
        eq(S.appointments.doctorId, membership.doctorId ?? -1),
        ...(membership.branchId ? [eq(S.appointments.branchId, membership.branchId)] : []),
      )))
    : membership.branchId
      ? eq(S.patients.branchId, membership.branchId)
      : eq(S.patients.organizationId, membership.organizationId);
  const scopedPatients = and(
    eq(S.patients.organizationId, membership.organizationId),
    patientScope,
  );

  const financeAllowed = canAccessClinicSection(membership.membershipRole, "invoices");
  const invoiceScope = [eq(S.invoices.organizationId, membership.organizationId)];
  const expenseScope = [eq(S.expenses.organizationId, membership.organizationId)];
  if (membership.branchId) {
    invoiceScope.push(eq(S.invoices.branchId, membership.branchId));
    expenseScope.push(eq(S.expenses.branchId, membership.branchId));
  }

  const scopedDoctors = db.select({ id: S.doctors.id }).from(S.doctors).where(and(...doctorScope));
  const clinicalScope = membership.membershipRole === "doctor"
    ? [eq(S.encounters.organizationId, membership.organizationId), eq(S.encounters.doctorId, membership.doctorId ?? -1)]
    : [eq(S.encounters.organizationId, membership.organizationId), inArray(S.encounters.doctorId, scopedDoctors)];
  const prescriptionScope = membership.membershipRole === "doctor"
    ? [eq(S.prescriptions.organizationId, membership.organizationId), eq(S.prescriptions.doctorId, membership.doctorId ?? -1)]
    : [eq(S.prescriptions.organizationId, membership.organizationId), inArray(S.prescriptions.doctorId, scopedDoctors)];

  const [doctors, patients, patientTotal, todayTotal, weekTotal, encounterTotal, prescriptionTotal, appointments, statuses, logs] = await Promise.all([
    db.select({ id: S.doctors.id, fullName: S.doctors.fullName, specialty: S.doctors.specialty })
      .from(S.doctors).where(and(...doctorScope)).orderBy(asc(S.doctors.fullName)).limit(5),
    db.select({ id: S.patients.id, patientCode: S.patients.patientCode, fullName: S.patients.fullName, phone: S.patients.phone })
      .from(S.patients).where(scopedPatients).orderBy(desc(S.patients.id)).limit(5),
    db.select({ value: count() }).from(S.patients).where(scopedPatients),
    db.select({ value: count() }).from(S.appointments).where(and(
      ...appointmentScope,
      gte(S.appointments.startsAt, todayStart),
      lt(S.appointments.startsAt, tomorrowStart),
    )),
    db.select({ value: count() }).from(S.appointments).where(and(
      ...appointmentScope,
      gte(S.appointments.startsAt, weekStart),
      lt(S.appointments.startsAt, tomorrowStart),
    )),
    db.select({ value: count() }).from(S.encounters).where(and(...clinicalScope)),
    db.select({ value: count() }).from(S.prescriptions).where(and(...prescriptionScope)),
    db.select({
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
      .where(and(...appointmentScope, gte(S.appointments.startsAt, new Date())))
      .orderBy(asc(S.appointments.startsAt)).limit(5),
    db.select({ status: S.appointments.status, value: count() })
      .from(S.appointments).where(and(...appointmentScope, gte(S.appointments.startsAt, weekStart), lt(S.appointments.startsAt, tomorrowStart)))
      .groupBy(S.appointments.status).orderBy(asc(S.appointments.status)),
    db.select({ id: S.auditLogs.id, action: S.auditLogs.action, userId: S.auditLogs.userId, createdAt: S.auditLogs.createdAt })
      .from(S.auditLogs).where(and(
        eq(S.auditLogs.organizationId, membership.organizationId),
        ...( ["org_owner", "org_admin", "clinic_admin"].includes(membership.membershipRole)
          ? []
          : [eq(S.auditLogs.userId, membership.user.id)]),
      )).orderBy(desc(S.auditLogs.id)).limit(5),
  ]);

  const [invoiceTotals, expenseTotal, invoiceCount] = financeAllowed
    ? await Promise.all([
      db.select({ total: sum(S.invoices.totalEgp), paid: sum(S.invoices.paidEgp) })
        .from(S.invoices).where(and(...invoiceScope)),
      db.select({ total: sum(S.expenses.amountEgp) }).from(S.expenses).where(and(...expenseScope)),
      db.select({ value: count() }).from(S.invoices).where(and(...invoiceScope)),
    ])
    : [[{ total: null, paid: null }], [{ total: null }], [{ value: 0 }]];

  const totalPatients = Number(patientTotal[0]?.value ?? 0);
  const appointmentsToday = Number(todayTotal[0]?.value ?? 0);
  const appointmentsThisWeek = Number(weekTotal[0]?.value ?? 0);
  const invoiceTotal = invoiceTotals[0]?.total ?? "0";
  const amountPaid = invoiceTotals[0]?.paid ?? "0";
  const outstanding = Math.max(0, Number(invoiceTotal) - Number(amountPaid));
  const expenseAmount = expenseTotal[0]?.total ?? "0";
  const initials = (name: string) => name.split(" ").map((word) => word[0]).slice(0, 2).join("");

  return (
    <ClinicShell
      active="dashboard"
      userName={membership.user.fullName}
      organizationName={organization?.name || "العيادة"}
      branchCount={Number(branchTotal?.value ?? 0)}
    >
      <WelcomeBanner name={membership.user.fullName} count={appointmentsToday} />

      <div className={`grid gap-4 md:grid-cols-2 ${financeAllowed ? "xl:grid-cols-4" : "xl:grid-cols-4"}`}>
        <Kpi label="المرضى" value={totalPatients.toLocaleString("ar-EG")} unit="مريض" sub="ضمن نطاق العيادة الحالي" dark />
        <Kpi label="مواعيد اليوم" value={appointmentsToday.toLocaleString("ar-EG")} unit="موعد" sub={`${appointmentsThisWeek.toLocaleString("ar-EG")} هذا الأسبوع`} />
        <Kpi label="الزيارات" value={Number(encounterTotal[0]?.value ?? 0).toLocaleString("ar-EG")} unit="زيارة" sub="زيارات مسجلة" />
        <Kpi label="الوصفات" value={Number(prescriptionTotal[0]?.value ?? 0).toLocaleString("ar-EG")} unit="وصفة" sub="وصفات مسجلة" />
        {financeAllowed && <Kpi label="المحصل" value={money(amountPaid)} unit="ج.م" sub="الفواتير المدفوعة" />}
        {financeAllowed && <Kpi label="المستحقات" value={money(String(outstanding))} unit="ج.م" sub={`${Number(invoiceCount[0]?.value ?? 0)} فاتورة`} />}
        {financeAllowed && <Kpi label="المصروفات" value={money(expenseAmount)} unit="ج.م" sub="مصروفات مسجلة" />}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="المواعيد القادمة" sub="ضمن نطاق العيادة والفرع الحالي">
          {appointments.length ? <div className="grid gap-2">
            {appointments.map((appointment) => (
              <div key={appointment.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-sm">
                <span className="rounded-lg bg-blue-50 px-3 py-2 font-black text-blue-700">{formatTime(appointment.startsAt)}</span>
                <div><p className="font-black">{appointment.patientName || "مريض"}</p><p className="text-xs text-slate-400">{appointment.doctorName || "طبيب"}</p></div>
                <span className="ms-auto rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">{arabicStatus(appointment.status)}</span>
              </div>
            ))}
          </div> : <div className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
            <p>لا توجد مواعيد قادمة.</p>
            <Link href="/app/appointments" className="mt-3 inline-block font-bold text-blue-700">احجز أول موعد ←</Link>
          </div>}
        </Card>

        <Card title="حالات المواعيد هذا الأسبوع">
          {statuses.length ? <div className="grid gap-2">
            {statuses.map((row) => <div key={row.status} className="flex justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm"><span>{arabicStatus(row.status)}</span><strong>{Number(row.value).toLocaleString("ar-EG")}</strong></div>)}
          </div> : <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">لا توجد مواعيد مسجلة هذا الأسبوع.</p>}
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="أحدث المرضى" action={<Link href="/app/patients" className="text-xs font-black text-blue-700">عرض الكل ←</Link>}>
          {patients.length ? <div className="grid gap-2">
            {patients.map((patient) => <div key={patient.id} className="flex items-center gap-3 border-b border-slate-100 py-2.5 last:border-0">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-blue-50 text-xs font-black text-blue-700">{initials(patient.fullName)}</span>
              <div><p className="text-sm font-black">{patient.fullName}</p><p className="text-xs text-slate-400">{patient.patientCode || `#${patient.id}`} · {patient.phone || "—"}</p></div>
            </div>)}
          </div> : <div className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500"><p>لا يوجد مرضى حتى الآن.</p><Link href="/app/patients" className="mt-3 inline-block font-bold text-blue-700">أضف أول مريض ←</Link></div>}
        </Card>

        <Card title="أطباء العيادة" action={<Link href="/app/doctors" className="text-xs font-black text-blue-700">عرض الكل ←</Link>}>
          {doctors.length ? <div className="grid gap-2">
            {doctors.map((doctor) => <div key={doctor.id} className="flex items-center gap-3 border-b border-slate-100 py-2.5 last:border-0">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-50 text-xs font-black text-emerald-700">{initials(doctor.fullName)}</span>
              <div><p className="text-sm font-black">{doctor.fullName}</p><p className="text-xs text-slate-400">{formatSpecialtyAr(doctor.specialty)}</p></div>
            </div>)}
          </div> : <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">لا يوجد أطباء مسجلون.</p>}
        </Card>

        <Card title="أحدث العمليات" action={<Link href="/app/audit-logs" className="text-xs font-black text-blue-700">عرض السجل ←</Link>}>
          {logs.length ? <div className="grid gap-2">
            {logs.map((log) => <div key={log.id} className="border-b border-slate-100 py-2.5 last:border-0"><p className="text-sm font-black">{arabicLabel(log.action)}</p><p className="text-xs text-slate-400">المستخدم رقم {log.userId ?? "—"} · {formatDateTime(log.createdAt)}</p></div>)}
          </div> : <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">لا توجد عمليات مسجلة.</p>}
        </Card>
      </div>
    </ClinicShell>
  );
}
