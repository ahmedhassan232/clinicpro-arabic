import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import * as S from "@/db/schema";
import { PageHead, StatCard, Panel, DataTable, StatusPill, Shell, SideLink } from "@/components/dash";
import { formatArabicNumber, formatEgp } from "@/lib/format";
import { planAr } from "@/lib/content-ar";
import { Building2, Users, Stethoscope, TrendingUp } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "مدير المنصة — مركز قيادة المنصة" };

const NAV = [
  ["dashboard", "مركز القيادة", "◈"],
  ["organizations", "المؤسسات", "🏢"],
  ["clinics", "العيادات والفروع", "🏥"],
  ["users", "المستخدمون", "👥"],
  ["doctors", "الأطباء", "🩺"],
  ["patients", "المرضى", "🧑‍⚕️"],
  ["subscriptions", "الاشتراكات", "💳"],
  ["plans", "الخطط والأسعار", "💎"],
  ["payments", "المدفوعات", "💰"],
  ["invoices", "الفواتير", "🧾"],
  ["coupons", "كوبونات الخصم", "🎟️"],
  ["specialties", "التخصصات الطبية", "⚕️"],
  ["support", "تذاكر الدعم", "🎧"],
  ["contact-messages", "رسائل التواصل", "✉️"],
  ["demo-requests", "طلبات العرض", "📅"],
  ["blog", "المدونة والمحتوى", "✍️"],
  ["audit-logs", "سجل العمليات", "📋"],
  ["system-settings", "إعدادات النظام", "⚙️"],
  ["reports", "التقارير", "📊"],
];

export default async function AdminDash() {
  const [
    orgCountRows,
    doctorCountRows,
    patientCountRows,
    orgs,
    users,
    subscriptions,
    plans,
    planDistribution,
    activePlanPrices,
    tickets,
    demos,
    contacts,
  ] = await Promise.all([
    db.select({ value: count() }).from(S.organizations),
    db.select({ value: count() }).from(S.doctors),
    db.select({ value: count() }).from(S.patients),
    db.select({ id: S.organizations.id, name: S.organizations.name, city: S.organizations.city, isActive: S.organizations.isActive })
      .from(S.organizations).orderBy(desc(S.organizations.id)).limit(5),
    db.select({ id: S.users.id, fullName: S.users.fullName, role: S.users.role })
      .from(S.users).orderBy(desc(S.users.id)).limit(4),
    db.select({ id: S.subscriptions.id, organizationId: S.subscriptions.organizationId, planId: S.subscriptions.planId, status: S.subscriptions.status })
      .from(S.subscriptions).orderBy(desc(S.subscriptions.id)).limit(4),
    db.select({ id: S.plans.id, slug: S.plans.slug, name: S.plans.name }).from(S.plans).orderBy(S.plans.sortOrder),
    db.select({ planId: S.subscriptions.planId, value: count() }).from(S.subscriptions).groupBy(S.subscriptions.planId),
    db.select({ monthly: S.plans.priceMonthlyEgp, annual: S.plans.priceAnnualEgp, billingCycle: S.subscriptions.billingCycle })
      .from(S.subscriptions).innerJoin(S.plans, eq(S.subscriptions.planId, S.plans.id)).where(eq(S.subscriptions.status, "active")),
    db.select({ id: S.supportTickets.id, subject: S.supportTickets.subject, status: S.supportTickets.status })
      .from(S.supportTickets).orderBy(desc(S.supportTickets.id)).limit(3),
    db.select({ id: S.demoRequests.id, name: S.demoRequests.name, specialty: S.demoRequests.specialty, status: S.demoRequests.status })
      .from(S.demoRequests).orderBy(desc(S.demoRequests.id)).limit(3),
    db.select({ id: S.contactMessages.id, name: S.contactMessages.name, status: S.contactMessages.status })
      .from(S.contactMessages).orderBy(desc(S.contactMessages.id)).limit(4),
  ]);

  const orgCount = Number(orgCountRows[0]?.value ?? 0);
  const doctorCount = Number(doctorCountRows[0]?.value ?? 0);
  const patientCount = Number(patientCountRows[0]?.value ?? 0);
  const subscriptionCount = planDistribution.reduce((total, row) => total + Number(row.value), 0);
  const planCounts = new Map(planDistribution.map((row) => [row.planId, Number(row.value)]));
  const mrr = activePlanPrices.reduce((total, row) => total + (
    row.billingCycle === "annual"
      ? Number(row.annual || 0) / 12
      : Number(row.monthly || 0)
  ), 0);

  const sidebar = (
    <div>
      <Link href="/" className="flex items-center gap-2.5 rounded-2xl bg-white/10 p-3">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-teal-400 font-black">ك</span>
        <span>
          <span className="block font-black">كلينيك برو</span>
          <span className="block text-[11px] text-white/60">مدير المنصة</span>
        </span>
      </Link>
      <div className="mt-4 grid gap-1">
        {NAV.map(([slug, label, icon]) => (
          <SideLink
            key={slug}
            href={slug === "dashboard" ? "/admin/dashboard" : `/admin/${slug}`}
            icon={<span>{icon}</span>}
            label={label}
            active={slug === "dashboard"}
          />
        ))}
      </div>
      <div className="mt-4 rounded-2xl bg-white/10 p-4 text-sm">
        <p className="font-black">نظرة عامة على المنصة</p>
        <p className="text-white/80">جميع الأرقام والفوترة أدناه مستخرجة مباشرة من السجلات الفعلية.</p>
      </div>
    </div>
  );

  return (
    <Shell
      sidebar={sidebar}
      topbar={
        <div className="flex items-center gap-3 rounded-[1.4rem] border bg-white p-3 shadow-sm">
          <input
            placeholder="ابحث عن مؤسسة أو مستخدم أو فاتورة…"
            className="w-full rounded-xl bg-slate-100 px-4 py-2.5 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-blue-200"
          />
          <Link href="/" className="shrink-0 rounded-xl border px-4 py-2.5 text-sm font-bold">
            الموقع ←
          </Link>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-teal-400 font-black text-white">
            م
          </span>
        </div>
      }
    >
      <PageHead
        eyebrow="مدير المنصة · بيانات حية"
        title="مركز قيادة المنصة"
        sub="يتم احتساب الإحصائيات والفوترة الدورية مباشرة من سجلات قاعدة البيانات الحالية."
        actions={
          <>
            <Link href="/admin/plans" className="rounded-2xl bg-white px-5 py-2.5 text-sm font-extrabold text-slate-900">
              إدارة الخطط
            </Link>
            <Link href="/pricing" className="rounded-2xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-extrabold backdrop-blur">
              عرض صفحة الأسعار ←
            </Link>
          </>
        }
        gradient="from-[#0b1b33] via-blue-900 to-teal-700"
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="المؤسسات" value={formatArabicNumber(orgCount)} icon={<Building2 size={18} />} tone="blue" />
        <StatCard label="الأطباء" value={formatArabicNumber(doctorCount)} icon={<Stethoscope size={18} />} tone="violet" />
        <StatCard label="المرضى" value={formatArabicNumber(patientCount)} icon={<Users size={18} />} tone="emerald" />
        <StatCard label="الإيراد الشهري المتكرر" value={formatEgp(mrr)} icon={<TrendingUp size={18} />} tone="amber" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <Panel title="إيرادات الاشتراكات الدورية" sub="الاشتراكات النشطة وفق دورة الفوترة لكل خطة">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-emerald-50 p-4">
              <p className="text-xs font-bold text-emerald-700">الإيراد الشهري المتكرر</p>
              <p className="mt-1 text-xl font-black">{formatEgp(mrr)}</p>
            </div>
            <div className="rounded-2xl bg-blue-50 p-4">
              <p className="text-xs font-bold text-blue-700">المعدل السنوي المتوقع</p>
              <p className="mt-1 text-xl font-black">{formatEgp(mrr * 12)}</p>
            </div>
            <div className="rounded-2xl bg-violet-50 p-4">
              <p className="text-xs font-bold text-violet-700">الاشتراكات النشطة</p>
              <p className="mt-1 text-xl font-black">{formatArabicNumber(activePlanPrices.length)}</p>
            </div>
          </div>
        </Panel>
        <Panel title="توزيع الخطط" sub={`${formatArabicNumber(subscriptionCount)} اشتراك مسجل`}>
          {plans.length ? (
            <div className="grid gap-3">
              {plans.map((plan) => {
                const total = planCounts.get(plan.id) ?? 0;
                const percent = subscriptionCount ? Math.round((total / subscriptionCount) * 100) : 0;
                return (
                  <div key={plan.id} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
                    <span className="min-w-24 text-sm font-black">{planAr(plan.slug).name}</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-teal-400" style={{ width: `${percent}%` }} />
                    </div>
                    <span className="text-xs font-bold text-slate-500">
                      {formatArabicNumber(total)} · {formatArabicNumber(percent)}٪
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">لا توجد خطط مضافة بعد.</p>
          )}
          <Link href="/admin/plans" className="mt-3 block rounded-2xl bg-slate-900 py-2.5 text-center text-sm font-extrabold text-white">
            تعديل الأسعار ←
          </Link>
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel
          title="أحدث المؤسسات"
          sub="سجلات المؤسسات الحالية"
          action={<Link href="/admin/organizations" className="text-sm font-bold text-blue-700">عرض الكل ←</Link>}
        >
          <DataTable
            cols={["المؤسسة", "المدينة", "الحالة"]}
            empty="لم يتم إنشاء أي مؤسسات بعد."
            rows={orgs.map((org) => [
              <span key="name" className="font-bold">{org.name}</span>,
              org.city || "—",
              <StatusPill key="status" status={org.isActive ? "active" : "suspended"} />,
            ])}
          />
        </Panel>
        <Panel
          title="قائمة انتظار الدعم"
          sub="تذاكر الدعم وطلبات العروض التوضيحية"
          action={<Link href="/admin/support" className="text-sm font-bold text-blue-700">مراجعة ←</Link>}
        >
          <DataTable
            cols={["الموضوع", "الحالة"]}
            empty="لا توجد تذاكر دعم أو طلبات عرض حاليًا."
            rows={[
              ...tickets.map((ticket) => [
                ticket.subject?.slice(0, 48) || `تذكرة #${formatArabicNumber(ticket.id)}`,
                <StatusPill key={`ticket-${ticket.id}`} status={ticket.status} />,
              ]),
              ...demos.map((demo) => [
                `طلب عرض #${formatArabicNumber(demo.id)} · ${demo.specialty || "—"}`,
                <StatusPill key={`demo-${demo.id}`} status={demo.status} />,
              ]),
            ]}
          />
        </Panel>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="أحدث المستخدمين" sub="حسابات المنصة">
          <DataTable
            cols={["المستخدم", "الدور"]}
            empty="لا توجد حسابات مستخدمين."
            rows={users.map((user) => [user.fullName, <StatusPill key={user.id} status={user.role} />])}
          />
        </Panel>
        <Panel title="الاشتراكات" sub="حالة الاشتراكات المسجلة">
          <DataTable
            cols={["المؤسسة", "الحالة"]}
            empty="لا توجد اشتراكات بعد."
            rows={subscriptions.map((subscription) => [
              `#${formatArabicNumber(subscription.organizationId)}`,
              <StatusPill key={subscription.id} status={subscription.status} />,
            ])}
          />
        </Panel>
        <Panel title="صندوق الوارد" sub="رسائل صفحة اتصل بنا">
          <DataTable
            cols={["المرسل", "الحالة"]}
            empty="لا توجد رسائل تواصل."
            rows={contacts.map((contact) => [contact.name, <StatusPill key={contact.id} status={contact.status} />])}
          />
        </Panel>
      </div>

      <div className="rounded-[1.6rem] border bg-white p-6 text-sm text-slate-500 shadow-sm">
        <p className="font-black text-slate-800">عزل بيانات المؤسسات</p>
        <p className="mt-1">
          جميع عمليات العيادات معزولة ومقيدة بالمؤسسة والفرع المرتبطين بالعضوية النشطة.{" "}
          <Link href="/security" className="font-bold text-blue-700">نموذج الأمان ←</Link> ·{" "}
          <Link href="/api/docs" className="font-bold text-blue-700">توثيق الواجهة البرمجية ←</Link>
        </p>
      </div>
    </Shell>
  );
}
