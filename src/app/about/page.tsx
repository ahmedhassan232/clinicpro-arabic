import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, StatBand, FinalCta } from "@/components/landing";
import { IMAGES } from "@/lib/utils";
import { HeartPulse, Globe2, ShieldCheck, Sparkles } from "lucide-react";

export const metadata = { title: "من نحن — كلينيك برو" };

export default function About() {
  return (
    <div>
      <SiteHeader />
      <section className="relative overflow-hidden bg-[#0b1b33] text-white">
        <div className="absolute inset-0" style={{ background: "radial-gradient(600px 300px at 20% 0%, rgba(47,107,255,.45), transparent), radial-gradient(500px 300px at 90% 40%, rgba(20,184,166,.3), transparent)" }} />
        <div className="container-x relative grid gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <Eyebrow tone="teal">قصتنا · القاهرة، مصر</Eyebrow>
            <h1 className="mt-5 text-4xl font-black leading-tight lg:text-6xl">
              الرعاية الصحية تستحق <span className="text-teal-300">نظامًا أفضل.</span>
            </h1>
            <p className="mt-5 text-white/75">
              بدأت كلينيك برو داخل عيادة في القاهرة كانت تعتمد على الأوراق والمحادثات اليومية والحسابات اليدوية. صممنا منصة عربية هادئة ومتكاملة بالجنيه المصري، وتخدم اليوم أكثر من ١,٢٠٠ عيادة من الإسكندرية إلى أسوان.
            </p>
            <div className="mt-7 grid grid-cols-3 gap-3">
              {[["٢٠٢١", "سنة التأسيس"], ["+١,٢٠٠", "عيادة ومركز"], ["٣٨", "عضوًا بالفريق"]].map(([v, l]) => (
                <div key={l} className="rounded-2xl border border-white/15 bg-white/10 p-4 text-center backdrop-blur">
                  <p className="text-2xl font-black">{v}</p>
                  <p className="text-xs text-white/60">{l}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="overflow-hidden rounded-[1.8rem] shadow-2xl">
            <img src={IMAGES.corridor} alt="فريق كلينيك برو" className="h-[420px] w-full object-cover" />
          </div>
        </div>
      </section>
      <section className="container-x py-14">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            [HeartPulse, "المريض أولًا", "كل قرار تصميمي يبدأ من تجربة المريض: حجز هادئ وفواتير واضحة وتذكيرات مناسبة."],
            [Globe2, "العربية أولًا", "الاتجاه من اليمين إلى اليسار هو الأساس لجميع الشاشات والنماذج والطباعة."],
            [ShieldCheck, "ثقة مبنية على الحماية", "عزل المؤسسات وسجل العمليات وأقل صلاحيات ممكنة جزء أساسي من النظام."],
            [Sparkles, "اهتمام بالتفاصيل", "تصميم احترافي واضح لكل طبيب ومريض وموظف وإدارة."],
          ].map(([Icon, t, d]: any, i: number) => (
            <div key={i} className="rounded-3xl border bg-white p-6 shadow-sm card-hover">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-teal-400 text-white"><Icon size={22} /></span>
              <p className="mt-4 font-extrabold">{t}</p>
              <p className="mt-1.5 text-sm text-slate-600">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10">
          <StatBand
            stats={[
              { value: "٤.٢ مليون", label: "موعد طبي" },
              { value: "٨٦٠ مليون ج.م", label: "فواتير صادرة" },
              { value: "+٣٠", label: "تخصصًا طبيًا" },
              { value: "١٠", label: "محافظات في مصر" },
            ]}
          />
        </div>
        <div className="mt-10 grid gap-6 rounded-[1.8rem] border bg-white p-8 shadow-sm lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-black">إلى أين نتجه</h2>
            <p className="mt-3 text-slate-600">
              نبدأ من مصر نحو المنطقة العربية، بتكاملات أوسع مع المستشفيات وشركات التأمين والمعامل، مع الحفاظ دائمًا على وعدنا: نظام عربي هادئ وآمن تحبه العيادات.
            </p>
          </div>
          <div className="overflow-hidden rounded-2xl">
            <img src={IMAGES.doctorTablet} alt="طبيب يستخدم كلينيك برو" className="h-64 w-full object-cover" />
          </div>
        </div>
      </section>
      <FinalCta title="شاركنا بناء مستقبل الرعاية الصحية في مصر." />
      <SiteFooter />
    </div>
  );
}
