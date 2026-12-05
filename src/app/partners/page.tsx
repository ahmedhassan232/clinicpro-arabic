import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";

export const metadata = { title: "الشركاء — كلينيك برو" };

export default function Partners() {
  return (
    <div>
      <SiteHeader />
      <section className="hero-glow py-14 text-center">
        <div className="container-x">
          <Eyebrow tone="violet">موزعون · شركاء تنفيذ · تكاملات</Eyebrow>
          <h1 className="mx-auto mt-4 max-w-2xl text-4xl font-black lg:text-6xl">
            لنطوّر عيادات مصر <span className="text-gradient">معًا.</span>
          </h1>
          <div className="mx-auto mt-8 grid max-w-4xl gap-4 text-right md:grid-cols-3">
            {[
              ["شريك مبيعات", "هامش ربح ٢٠–٣٠٪", "بيع وتهيئة العيادات في محافظتك مع تدريب ودعم مستمر."],
              ["شريك تنفيذ", "عائد ثابت ومتكرر", "نقل البيانات وإعداد القوالب وتدريب الفرق الطبية."],
              ["شريك تقني", "بناء مشترك", "تكاملات الدفع والمعامل والأجهزة الطبية وأنظمة المستشفيات."],
            ].map(([t, m, d]) => (
              <div key={t} className="rounded-3xl border bg-white p-6 shadow-sm">
                <p className="font-black">{t}</p>
                <p className="text-sm font-extrabold text-blue-700">{m}</p>
                <p className="mt-2 text-sm text-slate-600">{d}</p>
              </div>
            ))}
          </div>
          <a href="/contact" className="mt-8 inline-block rounded-2xl bg-slate-900 px-8 py-3.5 font-extrabold text-white">كن شريكًا الآن ←</a>
        </div>
      </section>
      <FinalCta />
      <SiteFooter />
    </div>
  );
}
