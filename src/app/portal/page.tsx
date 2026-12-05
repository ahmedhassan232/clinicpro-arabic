import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";

export const metadata = { title: "بوابة المريض — كلينيك برو" };

export default function PortalLanding() {
  return (
    <div><SiteHeader />
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-700 via-emerald-600 to-blue-600 py-16 text-white">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="container-x relative grid items-center gap-10 lg:grid-cols-2">
          <div>
            <Eyebrow tone="teal">محمي برمز التحقق</Eyebrow>
            <h1 className="mt-4 text-4xl font-black lg:text-6xl">صحتك <span className="text-teal-200">في مكان واحد.</span></h1>
            <p className="mt-4 text-white/80">احجز الزيارات واعرض الوصفات والنتائج المعتمدة وسدد الفواتير من حسابك العربي.</p>
            <div className="mt-6 flex gap-3">
              <Link href="/portal/dashboard" className="rounded-2xl bg-white px-7 py-3.5 font-extrabold text-slate-900">افتح بوابة المريض ←</Link>
              <Link href="/register/patient" className="rounded-2xl border border-white/30 bg-white/10 px-7 py-3.5 font-extrabold">إنشاء حساب</Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[320px] rounded-[2rem] border-[10px] border-slate-900 bg-white p-5 text-slate-900 shadow-2xl">
            <p className="text-xs font-extrabold text-slate-400">بوابة المريض</p>
            <div className="mt-2 rounded-2xl bg-gradient-to-br from-blue-600 to-teal-500 p-4 text-white"><p className="font-black">سجلات عيادتك</p><p className="text-xs text-white/80">خاصة ومربوطه بحسابك كـ مريض.</p></div>
            {[["المواعيد", "زياراتك"], ["الوصفات", "وصفاتك"], ["النتائج والفواتير", "سجلاتك"]].map(([title, description]) => <div key={title} className="mt-2 rounded-xl bg-slate-100 px-3 py-2.5 text-xs font-bold"><span className="block">{title}</span><span className="mt-1 block font-medium text-slate-500">{description} تظهر بعد تسجيلها من العيادة.</span></div>)}
          </div>
        </div>
      </section>
      <section className="container-x grid gap-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {[["📅", "الحجز والمتابعة", "إدارة مواعيدك وفق قواعد العيادة."], ["💊", "الوصفات", "وصفات واضحة ومتاحة لك."], ["🧪", "النتائج", "النتائج المعتمدة فقط."], ["🧾", "الدفع الإلكتروني", "الفواتير والمدفوعات."]].map(([e, t, d]) => (
          <div key={t} className="rounded-3xl border bg-white p-6 shadow-sm card-hover"><p className="text-3xl">{e}</p><p className="mt-3 font-black">{t}</p><p className="text-sm text-slate-500">{d}</p></div>
        ))}
      </section>
      <FinalCta title="زيارتك القادمة على بُعد ٦٠ ثانية." />
      <SiteFooter /></div>
  );
}
