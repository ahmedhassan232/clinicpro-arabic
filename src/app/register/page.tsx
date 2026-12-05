import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow } from "@/components/landing";

export const metadata = { title: "إنشاء حساب — كلينيك برو" };

export default function Register() {
  return (
    <div><SiteHeader />
      <section className="hero-glow py-14 text-center"><div className="container-x">
        <Eyebrow>تجربة مجانية لمدة 14 يومًا · بدون بطاقة</Eyebrow>
        <h1 className="mx-auto mt-4 max-w-2xl text-4xl font-black lg:text-5xl">كيف ستستخدم <span className="text-gradient">كلينيك برو؟</span></h1>
        <div className="mx-auto mt-8 grid max-w-3xl gap-4 text-right sm:grid-cols-3">
          {[["أملك عيادة", "الفروع والموظفون والسجلات والحسابات في منصة واحدة.", "/register/clinic", "from-blue-600 to-cyan-500"], ["أنا طبيب", "المواعيد والكشوفات والوصفات والتطبيق المحمول.", "/register/doctor", "from-violet-600 to-blue-500"], ["أنا مريض", "الحجز والسجلات والوصفات والمدفوعات.", "/register/patient", "from-teal-500 to-emerald-500"]].map(([t, d, h, g]: any) => (
            <Link key={t} href={h} className="group overflow-hidden rounded-[1.6rem] border bg-white shadow-sm card-hover">
              <div className={`h-2 bg-gradient-to-r ${g}`} /><div className="p-6"><p className="text-lg font-black group-hover:text-blue-700">{t}</p><p className="mt-1 text-sm text-slate-600">{d}</p><span className="mt-3 inline-block font-extrabold text-blue-700">متابعة ←</span></div>
            </Link>
          ))}
        </div>
      </div></section>
      <SiteFooter /></div>
  );
}
