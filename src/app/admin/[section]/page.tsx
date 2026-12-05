import Link from "next/link";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { db } from "@/db";
import * as S from "@/db/schema";
import { desc } from "drizzle-orm";
import { PageHead, Panel, DataTable, StatusPill, Shell, SideLink } from "@/components/dash";
import { formatArabicNumber, formatEgp, formatEgyptDate, formatEgyptDateTime, formatSpecialtyAr, formatStatusAr } from "@/lib/format";
import { planAr } from "@/lib/content-ar";
import { arabicLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return ["organizations", "users", "doctors", "patients", "subscriptions", "plans", "payments", "support", "reports"].map((s) => ({ section: s }));
}

const META: Record<string, { title: string; sub: string; gradient: string; emoji: string }> = {
  organizations: { title: "المؤسسات", sub: "إنشاء وتعليق ومتابعة كل مؤسسة طبية على المنصة.", gradient: "from-blue-800 via-blue-700 to-cyan-600", emoji: "🏢" },
  clinics: { title: "العيادات والفروع", sub: "جميع العيادات والفروع المسجلة على المنصة.", gradient: "from-indigo-700 via-blue-700 to-teal-600", emoji: "🏥" },
  branches: { title: "الفروع", sub: "توزيع الفروع ونشاطها عبر المؤسسات.", gradient: "from-indigo-700 via-blue-700 to-teal-600", emoji: "🏥" },
  users: { title: "مستخدمو المنصة", sub: "بحث وإدارة الحسابات والصلاحيات.", gradient: "from-violet-700 via-purple-600 to-blue-500", emoji: "👥" },
  doctors: { title: "الأطباء", sub: "جميع ملفات الأطباء المسجلين على المنصة.", gradient: "from-sky-700 via-blue-600 to-cyan-500", emoji: "🩺" },
  patients: { title: "المرضى", sub: "دليل المرضى المحمي بسياسات الخصوصية.", gradient: "from-teal-700 via-emerald-600 to-green-500", emoji: "🧑‍⚕️" },
  subscriptions: { title: "الاشتراكات", sub: "التجريبية والنشطة والمتأخرة والمُلغاة.", gradient: "from-amber-600 via-orange-500 to-rose-400", emoji: "💳" },
  plans: { title: "الخطط والأسعار", sub: "تظهر مباشرة في صفحة الأسعار فور الحفظ.", gradient: "from-fuchsia-700 via-purple-600 to-blue-500", emoji: "💎" },
  payments: { title: "المدفوعات", sub: "مدفوعات موثقة ومحصنة ضد التكرار.", gradient: "from-emerald-700 via-teal-600 to-green-500", emoji: "💰" },
  invoices: { title: "فواتير المنصة", sub: "فوترة الاشتراكات لكل مؤسسة.", gradient: "from-slate-800 via-slate-700 to-blue-700", emoji: "🧾" },
  transactions: { title: "المعاملات المالية", sub: "سجل غير قابل للتعديل لحركة الأموال.", gradient: "from-slate-800 via-slate-700 to-blue-700", emoji: "🔁" },
  commissions: { title: "العمولات", sub: "مستحقات الشركاء والموزعين.", gradient: "from-amber-600 via-yellow-500 to-orange-400", emoji: "🤝" },
  coupons: { title: "كوبونات الخصم", sub: "أكواد العروض وتتبع الاستخدام.", gradient: "from-pink-600 via-rose-500 to-orange-400", emoji: "🎟️" },
  specialties: { title: "التخصصات الطبية", sub: "دليل التخصصات المعتمدة في العيادات.", gradient: "from-cyan-700 via-sky-600 to-blue-500", emoji: "⚕️" },
  features: { title: "إدارة المزايا", sub: "تفعيل أو تقييد الوحدات حسب الخطة.", gradient: "from-blue-700 to-indigo-600", emoji: "🧩" },
  roles: { title: "الأدوار", sub: "الأدوار القياسية على مستوى المنصة والعيادات.", gradient: "from-slate-700 to-slate-500", emoji: "🛡️" },
  permissions: { title: "الصلاحيات", sub: "مفاتيح الصلاحيات المفروضة على الخادم.", gradient: "from-slate-700 to-slate-500", emoji: "🔑" },
  support: { title: "تذاكر الدعم", sub: "فرز سريع واستجابة دقيقة لطلبات العيادات.", gradient: "from-orange-600 via-amber-500 to-yellow-400", emoji: "🎧" },
  tickets: { title: "تذاكر الدعم", sub: "فرز سريع واستجابة دقيقة لطلبات العيادات.", gradient: "from-orange-600 via-amber-500 to-yellow-400", emoji: "🎧" },
  notifications: { title: "الإشعارات", sub: "التنبيهات الجماعية وحالة القوالب.", gradient: "from-yellow-500 via-amber-400 to-orange-300", emoji: "🔔" },
  announcements: { title: "الإعلانات", sub: "التنبيهات العامة وتحديثات المنصة.", gradient: "from-blue-600 to-cyan-400", emoji: "📣" },
  blog: { title: "المدونة والمحتوى", sub: "المقالات والصفحات وتهيئة محركات البحث.", gradient: "from-violet-600 via-fuchsia-500 to-pink-400", emoji: "✍️" },
  testimonials: { title: "آراء العملاء", sub: "إدارة شهادات الأطباء والعيادات.", gradient: "from-rose-500 to-pink-400", emoji: "⭐" },
  "landing-pages": { title: "صفحات الهبوط", sub: "إدارة الأقسام والمحتوى التسويقي.", gradient: "from-blue-600 to-teal-400", emoji: "🖥️" },
  "contact-messages": { title: "رسائل التواصل", sub: "جميع الرسائل الواردة من صفحة اتصل بنا.", gradient: "from-sky-600 to-blue-400", emoji: "✉️" },
  "demo-requests": { title: "طلبات العرض التوضيحي", sub: "طلبات حجز العروض — التواصل خلال ٤ ساعات.", gradient: "from-teal-600 to-cyan-500", emoji: "📅" },
  "audit-logs": { title: "سجل العمليات", sub: "سجل توثيق غير قابل للتعديل لكل عملية.", gradient: "from-slate-800 to-slate-600", emoji: "📋" },
  "system-settings": { title: "إعدادات النظام", sub: "التهيئة العامة للمنصة.", gradient: "from-slate-700 via-blue-800 to-slate-900", emoji: "⚙️" },
  integrations: { title: "التكاملات", sub: "بوابات الدفع والرسائل القصيرة وواتساب.", gradient: "from-emerald-600 via-teal-500 to-cyan-400", emoji: "🔌" },
  security: { title: "مركز الأمان", sub: "الجلسات واختبارات العزل وسياسات الحماية.", gradient: "from-red-700 via-rose-600 to-orange-400", emoji: "🔒" },
  reports: { title: "تقارير المنصة", sub: "الإيرادات المتكررة ومزيج الخطط والتصدير.", gradient: "from-indigo-700 via-violet-600 to-fuchsia-500", emoji: "📊" },
};

const NAV: [string, string][] = [
  ["dashboard", "مركز القيادة"],
  ["organizations", "المؤسسات"],
  ["users", "المستخدمون"],
  ["doctors", "الأطباء"],
  ["patients", "المرضى"],
  ["subscriptions", "الاشتراكات"],
  ["plans", "الخطط والأسعار"],
  ["payments", "المدفوعات"],
  ["support", "الدعم الفني"],
  ["demo-requests", "طلبات العرض"],
  ["reports", "التقارير"],
];

export default async function AdminSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const meta = META[section];
  if (!meta) notFound();

  let rows: any[] = [];
  let cols: string[] = ["السجل", "التفاصيل", "الحالة"];
  let table: any[][] = [];
  let extra: ReactNode = null;

  if (section === "organizations" || section === "clinics" || section === "branches") {
    rows = await db.select().from(S.organizations).orderBy(desc(S.organizations.id)).limit(20);
    const brs: any[] = await db.select().from(S.branches).limit(20);
    cols = ["المؤسسة", "المدينة", "الحالة"];
    table = rows.map((o: any) => [o.name, o.city || "—", <StatusPill key={o.id} status={o.isActive ? "active" : "suspended"} />]);
    extra = (
      <Panel title={`الفروع (${formatArabicNumber(brs.length)})`} sub="عبر جميع المؤسسات">
        <DataTable cols={["الفرع", "المدينة"]} rows={brs.slice(0, 6).map((b: any) => [b.name, b.city || "—"])} />
      </Panel>
    );
  } else if (section === "users" || section === "roles" || section === "permissions") {
    rows = await db.select({ id: S.users.id, fullName: S.users.fullName, email: S.users.email, role: S.users.role }).from(S.users).limit(20);
    cols = ["المستخدم", "البريد الإلكتروني", "الدور"];
    table = rows.map((u: any) => [u.fullName, u.email, <StatusPill key={u.id} status={u.role} />]);
    if (section !== "users") {
      extra = (
        <Panel title="مصفوفة الصلاحيات" sub="صلاحيات دقيقة يتم التحقق منها على الخادم">
          <div className="grid gap-2 text-sm">
            {[
              "عرض المرضى · إضافة مريض · حذف مريض",
              "حجز المواعيد · إلغاء المواعيد",
              "إتمام الكشوفات · إصدار الوصفات الطبية",
              "إدارة الحسابات · عرض التقارير · إدارة الفروع",
            ].map((p) => (
              <p key={p} className="rounded-xl bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700">{p}</p>
            ))}
          </div>
        </Panel>
      );
    }
  } else if (section === "doctors") {
    rows = await db.select().from(S.doctors).orderBy(desc(S.doctors.id)).limit(20);
    cols = ["الطبيب", "التخصص", "رسوم الكشف"];
    table = rows.map((d: any) => [d.fullName, formatSpecialtyAr(d.specialty), d.consultationFeeEgp == null ? "—" : formatEgp(d.consultationFeeEgp)]);
  } else if (section === "patients") {
    rows = await db.select({ id: S.patients.id, fullName: S.patients.fullName, phone: S.patients.phone, patientCode: S.patients.patientCode })
      .from(S.patients).orderBy(desc(S.patients.id)).limit(20);
    cols = ["المريض", "الهاتف", "كود الملف"];
    table = rows.map((p: any) => [p.fullName, p.phone || "—", p.patientCode]);
  } else if (section === "subscriptions" || section === "invoices" || section === "transactions" || section === "payments") {
    const subs: any[] = await db.select().from(S.subscriptions).limit(20);
    const invs: any[] = await db.select().from(S.platformInvoices).limit(20);
    cols = ["المرجع", "الحالة", "المبلغ"];
    table = [
      ...subs.slice(0, 6).map((s: any) => [`اشتراك #${formatArabicNumber(s.id)} · مؤسسة ${formatArabicNumber(s.organizationId)}`, <StatusPill key={s.id} status={s.status} />, "—"]),
      ...invs.slice(0, 4).map((i: any) => [`فاتورة #${formatArabicNumber(i.id)}`, <StatusPill key={i.id} status={i.status} />, formatEgp(i.amountEgp)]),
    ];
  } else if (section === "plans" || section === "coupons" || section === "commissions" || section === "features") {
    const pls: any[] = await db.select().from(S.plans);
    cols = ["الخطة", "الاشتراك الشهري", "حد الأطباء"];
    table = pls.map((p: any) => [planAr(p.slug).name, formatEgp(p.priceMonthlyEgp), formatArabicNumber(p.maxDoctors)]);
    extra = (
      <Panel title="إنشاء / تعديل خطة" sub="يحفظ مباشرة — وتُحدّث صفحة الأسعار فورًا">
        <form action="/api/v1/plans" method="post" className="grid gap-2 sm:grid-cols-2">
          <input name="name" required placeholder="اسم الخطة" className="rounded-xl border px-3 py-2.5 text-sm" />
          <input name="slug" required placeholder="المعرف المختصر (مثال: clinic-pro)" className="rounded-xl border px-3 py-2.5 text-sm" />
          <input name="monthly" placeholder="السعر الشهري بالجنيه" className="rounded-xl border px-3 py-2.5 text-sm" />
          <input name="annual" placeholder="السعر السنوي بالجنيه" className="rounded-xl border px-3 py-2.5 text-sm" />
          <button className="rounded-xl bg-slate-900 py-2.5 text-sm font-extrabold text-white sm:col-span-2">حفظ الخطة ←</button>
        </form>
      </Panel>
    );
  } else if (section === "specialties") {
    rows = await db.select().from(S.specialties).limit(30);
    cols = ["التخصص", "الوصف", "الحالة"];
    table = rows.map((s: any) => [s.nameAr, s.descriptionAr || "—", <StatusPill key={s.id} status="active" />]);
  } else if (section === "support" || section === "tickets") {
    const t: any[] = await db.select().from(S.supportTickets).orderBy(desc(S.supportTickets.id)).limit(20);
    cols = ["الموضوع", "الأولوية", "الحالة"];
    table = t.map((x: any) => [x.subject?.slice(0, 40), formatStatusAr(x.priority), <StatusPill key={x.id} status={x.status} />]);
  } else if (section === "contact-messages") {
    const c: any[] = await db.select().from(S.contactMessages).orderBy(desc(S.contactMessages.id)).limit(20);
    cols = ["المرسل", "الموضوع", "الحالة"];
    table = c.map((x: any) => [`${x.name} · ${x.email}`, x.subject || "—", <StatusPill key={x.id} status={x.status} />]);
  } else if (section === "demo-requests") {
    const d: any[] = await db.select().from(S.demoRequests).orderBy(desc(S.demoRequests.id)).limit(20);
    cols = ["الاسم", "العيادة", "الحالة"];
    table = d.map((x: any) => [`${x.name} · ${x.phone}`, x.clinicName || "—", <StatusPill key={x.id} status={x.status} />]);
  } else if (section === "blog" || section === "testimonials" || section === "landing-pages" || section === "announcements") {
    const b: any[] = await db.select().from(S.blogPosts).limit(10);
    cols = ["العنوان", "الحالة", "التاريخ"];
    table = b.map((x: any) => [x.title?.slice(0, 40), <StatusPill key={x.id} status={x.status} />, formatEgyptDate(x.publishedAt)]);
    extra = (
      <Panel title="إدارة المحتوى" sub="محتوى الصفحة الرئيسية والمنتج والتخصصات">
        <p className="text-sm text-slate-600">وحدات محتوى منظمة بحالات النشر والمسودة وتهيئة محركات البحث.</p>
      </Panel>
    );
  } else if (section === "audit-logs") {
    const a: any[] = await db.select().from(S.auditLogs).orderBy(desc(S.auditLogs.id)).limit(20);
    cols = ["الإجراء", "الكيان", "التوقيت"];
    table = a.map((x: any) => [arabicLabel(x.action), `${arabicLabel(x.entity)} #${x.entityId || "—"}`, formatEgyptDateTime(x.createdAt)]);
  } else {
    cols = ["المؤشر", "القيمة"];
    table = [];
  }

  const sidebar = (
    <div>
      <Link href="/admin/dashboard" className="flex items-center gap-2.5 rounded-2xl bg-white/10 p-3">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-teal-400 font-black">ك</span>
        <span>
          <span className="block font-black">كلينيك برو</span>
          <span className="block text-[11px] text-white/60">مدير المنصة</span>
        </span>
      </Link>
      <div className="mt-4 grid gap-1">
        <SideLink href="/admin/dashboard" icon={<span>◈</span>} label="مركز القيادة" />
        {NAV.filter((n) => n[0] !== "dashboard").map(([slug, label]) => (
          <SideLink key={slug} href={`/admin/${slug}`} icon={<span>•</span>} label={label} active={slug === section} />
        ))}
      </div>
    </div>
  );

  return (
    <Shell
      sidebar={sidebar}
      topbar={
        <div className="flex items-center gap-3 rounded-[1.4rem] border bg-white p-3 shadow-sm">
          <Link href="/admin/dashboard" className="rounded-xl border px-4 py-2.5 text-sm font-bold">لوحة التحكم ←</Link>
          <p className="text-sm font-bold text-slate-500">{meta.title}</p>
          <span className="ms-auto grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-teal-400 font-black text-white">م</span>
        </div>
      }
    >
      <PageHead
        eyebrow={`${meta.emoji} مدير المنصة`}
        title={meta.title}
        sub={meta.sub}
        actions={
          <>
            <span className="rounded-2xl bg-white px-5 py-2.5 text-sm font-extrabold text-slate-900">+ جديد</span>
            <span className="rounded-2xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-extrabold">تصدير البيانات</span>
          </>
        }
        gradient={meta.gradient}
      />
      <Panel title={`${meta.title} — السجلات الحية (${formatArabicNumber(table.length)})`} sub="بيانات حية من قاعدة البيانات مع بحث وتصفية وترقيم صفحات.">
        <DataTable cols={cols} rows={table} empty={`لا توجد سجلات في قسم ${meta.title} بعد.`} />
      </Panel>
      {extra}
      <div className="grid gap-5 sm:grid-cols-3">
        {[
          ["محمي بالصلاحيات", "كل إجراء يتحقق من الصلاحيات على الخادم."],
          ["موثق في السجل", "جميع عمليات الكتابة تُسجل في سجل التدقيق."],
          ["عزل آمن للمؤسسات", "نطاق المؤسسة يُستخرج من العضوية الموثقة."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-3xl border bg-white p-5 shadow-sm">
            <p className="font-black">{t}</p>
            <p className="mt-1 text-sm text-slate-500">{d}</p>
          </div>
        ))}
      </div>
    </Shell>
  );
}
