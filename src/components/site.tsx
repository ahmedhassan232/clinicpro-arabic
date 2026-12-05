"use client";
import Link from "next/link";
import { useState } from "react";
import { Stethoscope, Menu, X, ChevronDown } from "lucide-react";

type LLink = { label: string; href: string };

const productLinks: LLink[] = [
  { label: "إدارة العيادات", href: "/product/clinic-management" },
  { label: "إدارة المواعيد", href: "/product/appointment-management" },
  { label: "السجلات الطبية", href: "/product/electronic-medical-records" },
  { label: "بوابة المريض", href: "/product/patient-portal" },
  { label: "الحسابات والفواتير", href: "/product/financial-management" },
  { label: "كل المنتجات", href: "/product" },
];
const specialtyLinks: LLink[] = [
  { label: "طب الأسنان", href: "/specialties/dentistry" },
  { label: "الجلدية", href: "/specialties/dermatology" },
  { label: "أمراض القلب", href: "/specialties/cardiology" },
  { label: "طب الأطفال", href: "/specialties/pediatrics" },
  { label: "كل التخصصات", href: "/specialties" },
];
const solutionLinks: LLink[] = [
  { label: "الأطباء المستقلون", href: "/solutions/solo-doctors" },
  { label: "العيادات الخاصة", href: "/solutions/private-clinics" },
  { label: "المراكز الطبية", href: "/solutions/medical-centers" },
  { label: "المستشفيات", href: "/solutions/hospitals" },
  { label: "كل الحلول", href: "/solutions" },
];

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-teal-400 text-white shadow-lg shadow-blue-600/30">
        <Stethoscope size={20} strokeWidth={2.4} />
      </span>
      <span className="leading-none">
        <span className={`block text-[19px] font-black ${dark ? "text-white" : "text-slate-900"}`}>
          كلينيك <span className="text-blue-600">برو</span>
        </span>
        <span className={`block text-[11px] font-bold ${dark ? "text-white/60" : "text-slate-500"}`}>
          نظام تشغيل العيادات
        </span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState<string | null>(null);
  const mobileLinks: LLink[] = [
    { label: "المنتج", href: "/product" },
    { label: "التخصصات", href: "/specialties" },
    { label: "الحلول", href: "/solutions" },
    { label: "الأسعار", href: "/pricing" },
    { label: "المدونة", href: "/blog" },
    { label: "قصص النجاح", href: "/case-studies" },
    { label: "من نحن", href: "/about" },
    { label: "اتصل بنا", href: "/contact" },
    { label: "تسجيل الدخول", href: "/login" },
  ];
  return (
    <header className="site-header sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
      <div className="container-x flex h-[68px] items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 text-[14px] font-semibold text-slate-700 lg:flex">
          <Drop id="product" label="المنتج" links={productLinks} open={drop} setOpen={setDrop} />
          <Drop id="spec" label="التخصصات" links={specialtyLinks} open={drop} setOpen={setDrop} />
          <Drop id="sol" label="الحلول" links={solutionLinks} open={drop} setOpen={setDrop} />
          <Link className="rounded-full px-3.5 py-2 hover:bg-slate-100" href="/pricing">الأسعار</Link>
          <Link className="rounded-full px-3.5 py-2 hover:bg-slate-100" href="/blog">المدونة</Link>
          <Link className="rounded-full px-3.5 py-2 hover:bg-slate-100" href="/about">من نحن</Link>
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/login" className="rounded-full px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100">تسجيل الدخول</Link>
          <Link href="/book-demo" className="rounded-full border border-slate-200 px-4 py-2 text-sm font-bold hover:border-blue-300">احجز عرضًا</Link>
          <Link href="/register" className="rounded-full bg-gradient-to-r from-blue-700 to-blue-500 px-5 py-2.5 text-sm font-extrabold text-white shadow-lg shadow-blue-600/25 transition hover:shadow-blue-600/40">ابدأ مجانًا</Link>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            onClick={() => setOpen(!open)}
            aria-label="القائمة"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t bg-white px-5 py-4 lg:hidden">
          <div className="grid gap-1 text-[15px] font-semibold">
            {mobileLinks.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-slate-100">{l.label}</Link>
            ))}
            <div className="mt-2 flex gap-2">
              <Link href="/register" onClick={() => setOpen(false)} className="flex-1 rounded-2xl bg-blue-600 px-4 py-3 text-center font-extrabold text-white">ابدأ مجانًا</Link>
              <Link href="/book-demo" onClick={() => setOpen(false)} className="flex-1 rounded-2xl border px-4 py-3 text-center font-bold">احجز عرضًا</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function Drop({ id, label, links, open, setOpen }: { id: string; label: string; links: LLink[]; open: string | null; setOpen: (v: string | null) => void }) {
  return (
    <div className="relative" onMouseEnter={() => setOpen(id)} onMouseLeave={() => setOpen(null)}>
      <button type="button" className="flex items-center gap-1 rounded-full px-3.5 py-2 hover:bg-slate-100">
        {label} <ChevronDown size={14} />
      </button>
      {open === id && (
        <div className="absolute top-full mt-1 w-60 overflow-hidden rounded-2xl border bg-white p-2 shadow-2xl">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="block rounded-xl px-3 py-2.5 text-slate-700 hover:bg-blue-50 hover:text-blue-700">{l.label}</Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#0b1b33] text-white">
      <div className="absolute inset-0 opacity-40" style={{ background: "radial-gradient(600px 300px at 20% 0%, rgba(47,107,255,.4), transparent), radial-gradient(500px 300px at 90% 30%, rgba(20,184,166,.3), transparent)" }} />
      <div className="container-x relative py-14">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1fr]">
          <div>
            <Logo dark />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
              نظام تشغيل الرعاية الصحية للعيادات المصرية — المواعيد والسجلات الطبية والحسابات وبوابة المريض وتطبيقات الهاتف في منصة واحدة.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-full bg-white/10 px-3 py-1.5">🇪🇬 صُنع لمصر</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5">عربي بالكامل</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5">بالجنيه المصري</span>
            </div>
          </div>
          <FootCol title="المنتج" links={[
            { label: "كل المنتجات", href: "/product" },
            { label: "المواعيد", href: "/product/appointment-management" },
            { label: "السجلات الطبية", href: "/product/electronic-medical-records" },
            { label: "الحسابات", href: "/product/financial-management" },
            { label: "التطبيب عن بُعد", href: "/product/telemedicine" },
            { label: "التكاملات", href: "/integrations" },
          ]} />
          <FootCol title="التخصصات" links={[
            { label: "طب الأسنان", href: "/specialties/dentistry" },
            { label: "الجلدية", href: "/specialties/dermatology" },
            { label: "القلب", href: "/specialties/cardiology" },
            { label: "طب الأطفال", href: "/specialties/pediatrics" },
            { label: "كل التخصصات", href: "/specialties" },
          ]} />
          <FootCol title="الشركة" links={[
            { label: "من نحن", href: "/about" },
            { label: "الأسعار", href: "/pricing" },
            { label: "قصص النجاح", href: "/case-studies" },
            { label: "المدونة", href: "/blog" },
            { label: "الوظائف", href: "/careers" },
            { label: "الشركاء", href: "/partners" },
            { label: "اتصل بنا", href: "/contact" },
          ]} />
          <FootCol title="الثقة والأمان" links={[
            { label: "الأمان", href: "/security" },
            { label: "الخصوصية", href: "/privacy" },
            { label: "الشروط والأحكام", href: "/terms" },
            { label: "سياسة الاسترداد", href: "/refund-policy" },
            { label: "الدعم الفني", href: "/support" },
            { label: "مركز المساعدة", href: "/help-center" },
            { label: "احجز عرضًا", href: "/book-demo" },
          ]} />
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60 md:flex-row">
          <p>© ٢٠٢٦ كلينيك برو. جميع الحقوق محفوظة. القاهرة · الإسكندرية · الجيزة</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/portal" className="hover:text-white">بوابة المريض</Link>
            <Link href="/app/dashboard" className="hover:text-white">تطبيق العيادة</Link>
            <Link href="/admin/dashboard" className="hover:text-white">إدارة المنصة</Link>
            <Link href="/download" className="hover:text-white">تطبيقات الهاتف</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FootCol({ title, links }: { title: string; links: LLink[] }) {
  return (
    <div>
      <p className="text-xs font-extrabold text-white/50">{title}</p>
      <ul className="mt-4 space-y-2.5 text-sm font-medium text-white/80">
        {links.map((l) => (
          <li key={l.href + l.label}><Link href={l.href} className="transition hover:text-white">{l.label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
