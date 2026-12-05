import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";
import { INTEGRATIONS } from "@/lib/content";

export const metadata = { title: "التكاملات — كلينيك برو" };

export default function Integrations() {
  const cats = [...new Set(INTEGRATIONS.map((i) => i.cat))];
  return (
    <div>
      <SiteHeader />
      <section className="hero-glow py-14 text-center">
        <div className="container-x">
          <Eyebrow>المدفوعات · المراسلات · التشغيل البيني</Eyebrow>
          <h1 className="mx-auto mt-4 max-w-2xl text-4xl font-black lg:text-6xl">
            يتكامل بسلاسة مع <span className="text-gradient">أدوات السوق المصري.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">بوابات الدفع الإلكتروني في مصر، الرسائل القصيرة، واتساب، مزامنة التقويم، وتصدير المحاسبة.</p>
        </div>
      </section>
      {cats.map((cat) => (
        <section key={cat} className="container-x pb-8">
          <h2 className="text-lg font-black">{cat}</h2>
          <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {INTEGRATIONS.filter((i) => i.cat === cat).map((g) => (
              <div key={g.name} className="rounded-3xl border bg-white p-6 shadow-sm card-hover">
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-emerald-700">{g.status}</span>
                <p className="mt-3 text-lg font-black">{g.name}</p>
                <p className="mt-1 text-sm text-slate-600">{g.desc}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
      <div className="container-x pb-14">
        <div className="rounded-[1.6rem] border bg-white p-7 shadow-sm">
          <h2 className="font-black">هل تحتاج إلى تكامل مخصص؟</h2>
          <p className="text-sm text-slate-600">تشمل باقة المؤسسات الربط البرمجي وتبادل بيانات المختبرات والأشعة مع دعم فني مخصص.</p>
        </div>
      </div>
      <FinalCta />
      <SiteFooter />
    </div>
  );
}
