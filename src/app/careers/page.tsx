import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";

export const metadata = { title: "الوظائف — كلينيك برو" };

const JOBS = [
  ["مهندس برمجيات أول (تطوير الويب)", "القاهرة · عمل هجين", "تطوير وحدات متعددة المستأجرين من البداية للنهاية."],
  ["مصمم منتجات رقمية (تجربة عربية)", "القاهرة · عمل هجين", "تصميم واجهات طبية احترافية متوافقة مع العربية."],
  ["أخصائي نجاح عملاء العيادات", "الإسكندرية", "مساعدة وتدريب عيادات الأسنان والجلدية على الانطلاق."],
  ["مهندس تطبيقات الهاتف", "عن بُعد (مصر)", "تطوير تطبيقات الطبيب والمريض بمرونة وأمان."],
];

export default function Careers() {
  return (
    <div>
      <SiteHeader />
      <section className="bg-[#0b1b33] py-16 text-white">
        <div className="container-x text-center">
          <Eyebrow tone="teal">انضم إلينا · القاهرة وعن بُعد</Eyebrow>
          <h1 className="mx-auto mt-4 max-w-2xl text-4xl font-black lg:text-6xl">
            قدّم أفضل ما لديك <span className="text-teal-300">في قطاع صحي يصنع فارقًا.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-white/70">٣٨ عضوًا، أكثر من ١,٢٠٠ عيادة، وبيئة عمل عملية تقدر الإتقان والتعلم المستمر.</p>
        </div>
      </section>
      <section className="container-x grid gap-3 py-12">
        {JOBS.map(([t, l, d]) => (
          <div key={t} className="flex flex-wrap items-center gap-4 rounded-3xl border bg-white p-6 shadow-sm card-hover">
            <div>
              <p className="text-lg font-black">{t}</p>
              <p className="text-sm text-slate-500">{l} · {d}</p>
            </div>
            <a href="/contact" className="ms-auto rounded-2xl bg-slate-900 px-6 py-2.5 text-sm font-extrabold text-white">تقدّم الآن ←</a>
          </div>
        ))}
      </section>
      <FinalCta title="لم تجد دورك المناسب؟ راسلنا." sub="أرسل سيرتك الذاتية وأعمالك عبر صفحة التواصل — ونرد على الجميع." />
      <SiteFooter />
    </div>
  );
}
