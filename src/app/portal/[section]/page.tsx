import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, asc, count, desc, eq, gt, inArray, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db";
import * as S from "@/db/schema";
import { currentUser } from "@/lib/auth";
import { PATIENT_ROLES, requireOrgContext } from "@/lib/rbac";
import { ForbiddenView } from "@/components/forbidden";
import { ClinicShell, Kpi, Card } from "@/components/clinicdash";
import { formatStatusAr, formatEgp, formatSpecialtyAr, formatGenderAr } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return ["dashboard", "appointments", "book", "prescriptions"].map((section) => ({ section }));
}

const META: Record<string, { title: string; subtitle: string }> = {
  dashboard: { title: "ملخصي الصحي", subtitle: "ملخص من سجلاتك الفعلية في العيادة." },
  appointments: { title: "مواعيدي", subtitle: "مواعيدك المسجلة لدى العيادة." },
  book: { title: "احجز زيارة", subtitle: "تواصل مع العيادة لاختيار موعد متاح." },
  doctors: { title: "أطبائي", subtitle: "الأطباء النشطون في عيادتك." },
  prescriptions: { title: "وصفاتي", subtitle: "الوصفات المرتبطة بسجلك فقط." },
  results: { title: "نتائجي", subtitle: "النتائج التي اعتمدتها العيادة فقط." },
  "medical-history": { title: "تاريخي الطبي", subtitle: "زياراتك المسجلة في العيادة." },
  invoices: { title: "فواتيري", subtitle: "الفواتير المسجلة على ملفك." },
  payments: { title: "مدفوعاتي", subtitle: "المعاملات المرتبطة بفواتيرك." },
  documents: { title: "مستنداتي", subtitle: "المستندات المتاحة من العيادة." },
  notifications: { title: "تنبيهاتي", subtitle: "إشعارات حسابك المسجلة." },
  profile: { title: "ملفي", subtitle: "بيانات ملفك لدى العيادة." },
  settings: { title: "الإعدادات", subtitle: "تفضيلات الحساب المتاحة." },
};

function formatDate(value: Date): string {
  return new Intl.DateTimeFormat("ar-EG", {
    timeZone: "Africa/Cairo",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

function EmptyState({ text, action }: { text: string; action?: React.ReactNode }) {
  return <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">
    <p>{text}</p>{action && <div className="mt-3">{action}</div>}
  </div>;
}

export default async function PortalSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const meta = META[section];
  if (!meta) notFound();

  const auth = await requireOrgContext(PATIENT_ROLES);
  if (!auth.ok) {
    if (auth.status === 401) redirect(`/login?next=/portal/${section}`);
    const user = await currentUser();
    return <ForbiddenView role={user?.role} title="٤٠٣ — بوابة المريض فقط" message="هذه البوابة مخصصة لحسابات المرضى فقط." />;
  }

  const patientId = auth.data.patientId;
  if (!patientId) {
    return <ForbiddenView role={auth.data.user.role} title="مطلوب ملف مريض" message="هذا الحساب غير مرتبط بملف مريض في هذه العيادة." />;
  }

  const patientScope = and(
    eq(S.patients.id, patientId),
    eq(S.patients.organizationId, auth.data.organizationId),
  );
  const [patient] = await db.select({
    id: S.patients.id,
    patientCode: S.patients.patientCode,
    fullName: S.patients.fullName,
    gender: S.patients.gender,
    birthDate: S.patients.birthDate,
    phone: S.patients.phone,
    email: S.patients.email,
    city: S.patients.city,
    branchId: S.patients.branchId,
  }).from(S.patients).where(patientScope).limit(1);
  if (!patient) {
    return <ForbiddenView role={auth.data.user.role} title="مطلوب ملف مريض" message="هذا الحساب غير مرتبط بملف مريض في هذه العيادة." />;
  }

  const [organizationRows] = await Promise.all([
    db.select({ name: S.organizations.name }).from(S.organizations).where(eq(S.organizations.id, auth.data.organizationId)).limit(1),
  ]);
  const patientBranchScope = patient.branchId
    ? and(eq(S.doctors.branchId, patient.branchId), eq(S.doctors.organizationId, auth.data.organizationId))
    : eq(S.doctors.organizationId, auth.data.organizationId);
  const [doctors, appointments, upcomingAppointments, prescriptions, labResults, radiologyResults, encounters, invoices, payments, notifications] = await Promise.all([
    db.select({ id: S.doctors.id, fullName: S.doctors.fullName, specialty: S.doctors.specialty, rating: S.doctors.rating })
      .from(S.doctors).where(and(patientBranchScope, eq(S.doctors.isActive, true))).orderBy(asc(S.doctors.fullName)).limit(10),
    db.select({ id: S.appointments.id, startsAt: S.appointments.startsAt, status: S.appointments.status, doctorName: S.doctors.fullName, specialty: S.doctors.specialty })
      .from(S.appointments).leftJoin(S.doctors, and(
        eq(S.appointments.doctorId, S.doctors.id),
        eq(S.appointments.organizationId, S.doctors.organizationId),
      ))
      .where(and(eq(S.appointments.organizationId, auth.data.organizationId), eq(S.appointments.patientId, patientId)))
      .orderBy(desc(S.appointments.startsAt)).limit(20),
    db.select({ id: S.appointments.id, startsAt: S.appointments.startsAt, status: S.appointments.status, doctorName: S.doctors.fullName, specialty: S.doctors.specialty })
      .from(S.appointments).leftJoin(S.doctors, and(
        eq(S.appointments.doctorId, S.doctors.id),
        eq(S.appointments.organizationId, S.doctors.organizationId),
      ))
      .where(and(
        eq(S.appointments.organizationId, auth.data.organizationId),
        eq(S.appointments.patientId, patientId),
        gt(S.appointments.startsAt, sql`now()`),
      ))
      .orderBy(asc(S.appointments.startsAt)).limit(5),
    db.select({ id: S.prescriptions.id, status: S.prescriptions.status, instructions: S.prescriptions.instructions, createdAt: S.prescriptions.createdAt })
      .from(S.prescriptions).where(and(eq(S.prescriptions.organizationId, auth.data.organizationId), eq(S.prescriptions.patientId, patientId)))
      .orderBy(desc(S.prescriptions.createdAt)).limit(20),
    db.select({ id: S.labRequests.id, status: S.labRequests.status, result: S.labRequests.result, createdAt: S.labRequests.createdAt })
      .from(S.labRequests).where(and(eq(S.labRequests.organizationId, auth.data.organizationId), eq(S.labRequests.patientId, patientId)))
      .orderBy(desc(S.labRequests.createdAt)).limit(20),
    db.select({ id: S.radiologyRequests.id, status: S.radiologyRequests.status, report: S.radiologyRequests.report, createdAt: S.radiologyRequests.createdAt })
      .from(S.radiologyRequests).where(and(eq(S.radiologyRequests.organizationId, auth.data.organizationId), eq(S.radiologyRequests.patientId, patientId)))
      .orderBy(desc(S.radiologyRequests.createdAt)).limit(20),
    db.select({ id: S.encounters.id, chiefComplaint: S.encounters.chiefComplaint, diagnosis: S.encounters.diagnosis, createdAt: S.encounters.createdAt })
      .from(S.encounters).where(and(eq(S.encounters.organizationId, auth.data.organizationId), eq(S.encounters.patientId, patientId)))
      .orderBy(desc(S.encounters.createdAt)).limit(20),
    db.select({ id: S.invoices.id, number: S.invoices.number, totalEgp: S.invoices.totalEgp, paidEgp: S.invoices.paidEgp, status: S.invoices.status, createdAt: S.invoices.createdAt })
      .from(S.invoices).where(and(eq(S.invoices.organizationId, auth.data.organizationId), eq(S.invoices.patientId, patientId)))
      .orderBy(desc(S.invoices.createdAt)).limit(20),
    db.select({ id: S.transactions.id, type: S.transactions.type, method: S.transactions.method, amountEgp: S.transactions.amountEgp, createdAt: S.transactions.createdAt })
      .from(S.transactions).innerJoin(S.invoices, and(
        eq(S.transactions.invoiceId, S.invoices.id),
        eq(S.transactions.organizationId, S.invoices.organizationId),
      ))
      .where(and(eq(S.transactions.organizationId, auth.data.organizationId), eq(S.invoices.patientId, patientId)))
      .orderBy(desc(S.transactions.createdAt)).limit(20),
    db.select({ id: S.notifications.id, title: S.notifications.title, body: S.notifications.body, createdAt: S.notifications.createdAt })
      .from(S.notifications).where(and(eq(S.notifications.userId, auth.data.user.id), eq(S.notifications.organizationId, auth.data.organizationId)))
      .orderBy(desc(S.notifications.createdAt)).limit(20),
  ]);

  const [appointmentCountRows, prescriptionCountRows, labResultCountRows, radiologyResultCountRows, openInvoiceCountRows] = await Promise.all([
    db.select({ value: count() }).from(S.appointments).where(and(eq(S.appointments.organizationId, auth.data.organizationId), eq(S.appointments.patientId, patientId))),
    db.select({ value: count() }).from(S.prescriptions).where(and(eq(S.prescriptions.organizationId, auth.data.organizationId), eq(S.prescriptions.patientId, patientId))),
    db.select({ value: count() }).from(S.labRequests).where(and(
      eq(S.labRequests.organizationId, auth.data.organizationId),
      eq(S.labRequests.patientId, patientId),
      inArray(S.labRequests.status, ["approved", "verified"]),
      isNotNull(S.labRequests.result),
    )),
    db.select({ value: count() }).from(S.radiologyRequests).where(and(
      eq(S.radiologyRequests.organizationId, auth.data.organizationId),
      eq(S.radiologyRequests.patientId, patientId),
      inArray(S.radiologyRequests.status, ["approved", "verified"]),
      isNotNull(S.radiologyRequests.report),
    )),
    db.select({ value: count() }).from(S.invoices).where(and(
      eq(S.invoices.organizationId, auth.data.organizationId),
      eq(S.invoices.patientId, patientId),
      gt(S.invoices.totalEgp, S.invoices.paidEgp),
    )),
  ]);
  const appointmentCount = Number(appointmentCountRows[0]?.value ?? 0);
  const prescriptionCount = Number(prescriptionCountRows[0]?.value ?? 0);
  const approvedResultCount = Number(labResultCountRows[0]?.value ?? 0) + Number(radiologyResultCountRows[0]?.value ?? 0);
  const openInvoiceCount = Number(openInvoiceCountRows[0]?.value ?? 0);
  const approvedLabResults = labResults.filter((row) => ["approved", "verified"].includes(row.status.toLowerCase()) && row.result);
  const approvedRadiologyResults = radiologyResults.filter((row) => ["approved", "verified"].includes(row.status.toLowerCase()) && row.report);
  const openInvoices = invoices.filter((invoice) => Number(invoice.totalEgp || 0) > Number(invoice.paidEgp || 0));

  return (
    <ClinicShell active={section} role="patient" userName={patient.fullName} organizationName={organizationRows[0]?.name ?? "العيادة"}>
      <div className="rounded-2xl bg-gradient-to-l from-teal-700 via-emerald-600 to-blue-600 p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-white font-black text-teal-700">{patient?.fullName?.trim().slice(0, 1) || "م"}</span>
          <div><h1 className="text-2xl font-black">{meta.title}</h1><p className="text-[13px] text-white/80">{meta.subtitle}</p></div>
          <div className="ms-auto flex gap-2">
            <Link href="/portal/book" className="rounded-xl bg-white px-5 py-2.5 text-[12px] font-black text-teal-700">+ احجز زيارة</Link>
            <Link href="/" className="rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-[12px] font-black">الموقع ←</Link>
          </div>
        </div>
      </div>

      {section === "dashboard" && <>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Kpi label="المواعيد" value={appointmentCount.toLocaleString("ar-EG")} unit="موعد" sub="المواعيد المسجلة في ملفك" dark />
          <Kpi label="الوصفات" value={prescriptionCount.toLocaleString("ar-EG")} unit="وصفة" sub="الوصفات المسجلة" />
          <Kpi label="نتائج معتمدة" value={approvedResultCount.toLocaleString("ar-EG")} unit="نتيجة" sub="المعتمدة فقط" />
          <Kpi label="فواتير مستحقة" value={openInvoiceCount.toLocaleString("ar-EG")} unit="فاتورة" sub="الفواتير غير المسددة بالكامل" />
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <Card title="المواعيد القادمة">
            {upcomingAppointments.length ? <div className="grid gap-2">
              {upcomingAppointments.slice(0, 5).map((row) => <div key={row.id} className="rounded-xl border p-3 text-sm"><p className="font-black">{formatDate(row.startsAt)}</p><p className="text-slate-500">{row.doctorName || "الطبيب"} · {formatSpecialtyAr(row.specialty)} · {formatStatusAr(row.status)}</p></div>)}
            </div> : <EmptyState text="لا توجد مواعيد قادمة." action={<Link href="/portal/book" className="font-bold text-teal-700">اطلب أول موعد ←</Link>} />}
          </Card>
          <Card title="الإشعارات">
            {notifications.length ? <div className="grid gap-2">{notifications.slice(0, 5).map((row) => <div key={row.id} className="rounded-xl bg-slate-50 p-3"><p className="font-black">{row.title}</p>{row.body && <p className="mt-1 text-sm text-slate-500">{row.body}</p>}</div>)}</div> : <EmptyState text="لا توجد إشعارات مسجلة." />}
          </Card>
        </div>
      </>}

      {section === "book" && <Card title="الأطباء النشطون في عيادتك" sub="المواعيد المتاحة لا تُعرض إلا عند تسجيلها من العيادة.">
        {doctors.length ? <div className="grid gap-3 sm:grid-cols-2">{doctors.map((doctor) => <div key={doctor.id} className="rounded-xl border p-4"><p className="font-black">{doctor.fullName}</p><p className="text-sm text-slate-500">{formatSpecialtyAr(doctor.specialty)}</p><p className="mt-2 text-xs text-slate-400">تواصل مع العيادة لاختيار موعد متاح.</p></div>)}</div> : <EmptyState text="لا يوجد أطباء نشطون مسجلون في العيادة." />}
      </Card>}

      {section === "appointments" && <Card title="سجل المواعيد">
        {appointments.length ? <div className="grid gap-2">{appointments.map((row) => <div key={row.id} className="flex flex-wrap justify-between gap-2 rounded-xl border p-3 text-sm"><span className="font-black">{formatDate(row.startsAt)}</span><span>{row.doctorName || "—"} · {formatSpecialtyAr(row.specialty)}</span><span className="rounded-full bg-slate-100 px-3 py-1">{formatStatusAr(row.status)}</span></div>)}</div> : <EmptyState text="لا توجد مواعيد مسجلة حتى الآن." action={<Link href="/portal/book" className="font-bold text-teal-700">اطلب أول موعد ←</Link>} />}
      </Card>}

      {section === "doctors" && <Card title="الأطباء النشطون">
        {doctors.length ? <div className="grid gap-2">{doctors.map((doctor) => <div key={doctor.id} className="rounded-xl border p-3"><p className="font-black">{doctor.fullName}</p><p className="text-sm text-slate-500">{formatSpecialtyAr(doctor.specialty)}{doctor.rating ? ` · ${doctor.rating}★` : ""}</p></div>)}</div> : <EmptyState text="لا يوجد أطباء مسجلون." />}
      </Card>}

      {section === "prescriptions" && <Card title="الوصفات المسجلة">
        {prescriptions.length ? <div className="grid gap-2">{prescriptions.map((row) => <div key={row.id} className="rounded-xl border p-3"><p className="font-black">وصفة #{row.id} · {formatStatusAr(row.status)}</p><p className="text-xs text-slate-400">{formatDate(row.createdAt)}</p>{row.instructions && <p className="mt-2 text-sm text-slate-600">{row.instructions}</p>}</div>)}</div> : <EmptyState text="لا توجد وصفات مسجلة حتى الآن." />}
      </Card>}

      {section === "results" && <Card title="النتائج المعتمدة">
        {approvedLabResults.length + approvedRadiologyResults.length ? <div className="grid gap-2">
          {approvedLabResults.map((row) => <div key={`lab-${row.id}`} className="rounded-xl border p-3"><p className="font-black">نتيجة معمل #{row.id}</p><p className="text-xs text-slate-400">{formatDate(row.createdAt)}</p><p className="mt-2 whitespace-pre-wrap text-sm">{row.result}</p></div>)}
          {approvedRadiologyResults.map((row) => <div key={`rad-${row.id}`} className="rounded-xl border p-3"><p className="font-black">تقرير أشعة #{row.id}</p><p className="text-xs text-slate-400">{formatDate(row.createdAt)}</p><p className="mt-2 whitespace-pre-wrap text-sm">{row.report}</p></div>)}
        </div> : <EmptyState text="لا توجد نتائج معتمدة حتى الآن." />}
      </Card>}

      {section === "medical-history" && <Card title="الزيارات المسجلة">
        {encounters.length ? <div className="grid gap-2">{encounters.map((row) => <div key={row.id} className="rounded-xl border p-3"><p className="font-black">{formatDate(row.createdAt)}</p>{row.chiefComplaint && <p className="text-sm">الشكوى: {row.chiefComplaint}</p>}{row.diagnosis && <p className="text-sm text-slate-500">التشخيص: {row.diagnosis}</p>}</div>)}</div> : <EmptyState text="لم يتم تسجيل زيارات في ملفك بعد." />}
      </Card>}

      {section === "invoices" && <Card title="فواتيرك">
        {invoices.length ? <div className="grid gap-2">{invoices.map((row) => <div key={row.id} className="flex flex-wrap justify-between gap-2 rounded-xl border p-3 text-sm"><span className="font-black">{row.number}</span><span>الإجمالي {formatEgp(row.totalEgp)} · المدفوع {formatEgp(row.paidEgp)}</span><span>{formatStatusAr(row.status)}</span></div>)}</div> : <EmptyState text="لا توجد فواتير مسجلة." />}
      </Card>}

      {section === "payments" && <Card title="المدفوعات المسجلة">
        {payments.length ? <div className="grid gap-2">{payments.map((row) => <div key={row.id} className="flex justify-between rounded-xl border p-3 text-sm"><span>{formatDate(row.createdAt)} · {formatStatusAr(row.method)}</span><span className="font-black">{formatEgp(row.amountEgp)}</span></div>)}</div> : <EmptyState text="لا توجد مدفوعات مسجلة." />}
      </Card>}

      {section === "notifications" && <Card title="الإشعارات">
        {notifications.length ? <div className="grid gap-2">{notifications.map((row) => <div key={row.id} className="rounded-xl border p-3"><p className="font-black">{row.title}</p><p className="text-xs text-slate-400">{formatDate(row.createdAt)}</p>{row.body && <p className="mt-2 text-sm text-slate-500">{row.body}</p>}</div>)}</div> : <EmptyState text="لا توجد إشعارات مسجلة." />}
      </Card>}

      {section === "profile" && <Card title="بيانات ملفك">
        {patient ? <div className="grid gap-2 text-sm sm:grid-cols-2">
          <p><strong>الاسم:</strong> {patient.fullName}</p><p><strong>كود الملف:</strong> {patient.patientCode}</p>
          <p><strong>الهاتف:</strong> {patient.phone || "—"}</p><p><strong>البريد:</strong> {patient.email || auth.data.user.email}</p>
          <p><strong>النوع:</strong> {formatGenderAr(patient.gender)}</p><p><strong>المدينة:</strong> {patient.city || "—"}</p>
        </div> : <EmptyState text="بيانات الملف غير متاحة." />}
      </Card>}

      {(section === "documents" || section === "settings") && <Card title={meta.title}>
        <EmptyState text={section === "documents" ? "لا توجد مستندات متاحة للتنزيل." : "لا توجد تفضيلات إضافية مسجلة."} />
      </Card>}

      {section === "dashboard" && <div className="grid gap-4 xl:grid-cols-2">
        <Card title="آخر الوصفات">
          {prescriptions.length ? <div className="grid gap-2">{prescriptions.slice(0, 5).map((row) => <div key={row.id} className="flex justify-between rounded-xl bg-slate-50 p-3 text-sm"><span>وصفة #{row.id}</span><span>{formatStatusAr(row.status)}</span></div>)}</div> : <EmptyState text="لا توجد وصفات مسجلة." />}
        </Card>
        <Card title="الفواتير المستحقة">
          {openInvoices.length ? <div className="grid gap-2">{openInvoices.slice(0, 5).map((row) => <div key={row.id} className="flex justify-between rounded-xl bg-slate-50 p-3 text-sm"><span>{row.number}</span><span>{Math.max(0, Number(row.totalEgp || 0) - Number(row.paidEgp || 0)).toLocaleString("ar-EG")} ج.م</span></div>)}</div> : <EmptyState text="لا توجد فواتير مستحقة." />}
        </Card>
      </div>}

      <Card title="أقسام البوابة" sub="بياناتك تخص ملفك فقط">
        <div className="flex flex-wrap gap-2">{Object.entries(META).filter(([key]) => key !== section).slice(0, 8).map(([key, item]) => <Link key={key} href={`/portal/${key}`} className="rounded-full border px-4 py-2 text-[12.5px] font-black hover:border-teal-400 hover:text-teal-700">{item.title} ←</Link>)}</div>
      </Card>
    </ClinicShell>
  );
}
