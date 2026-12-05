import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, CheckList, CTAButtons, FinalCta, StatBand } from "@/components/landing";
import { SOLUTIONS } from "@/lib/content";
import { ArrowRight } from "lucide-react";

export async function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = SOLUTIONS.find((x) => x.slug === slug);
  return { title: s ? `${s.ar} — كلينيك برو` : "الحلول — كلينيك برو", description: s?.desc };
}

export default async function SolutionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = SOLUTIONS.find((x) => x.slug === slug);
  if (!s) notFound();
  const related = SOLUTIONS.filter((x) => x.slug !== slug).slice(0, 3);
  return (
    <div>
      <SiteHeader />
      <section className={`relative overflow-hidden bg-gradient-to-br ${s.gradient} text-white`}>
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="container-x relative py-16 lg:py-20">
          <Link href="/solutions" className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold">
            <ArrowRight size={14} /> جميع الحلول
          </Link>
          <p className="mt-5 text-sm font-extrabold text-white/75">{s.ar}</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-black lg:text-6xl">كلينيك برو لحلول {s.ar}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/85">{s.desc}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/register" className="rounded-2xl bg-white px-7 py-3.5 font-extrabold text-slate-900">ابدأ التجربة المجانية</Link>
            <Link href="/pricing" className="rounded-2xl border border-white/30 bg-white/10 px-7 py-3.5 font-extrabold">عرض الأسعار</Link>
          </div>
        </div>
      </section>
      <section className="container-x grid gap-8 py-14 lg:grid-cols-[1.2fr_.8fr]">
        <div>
          <Eyebrow>ما ستحصل عليه</Eyebrow>
          <h2 className="mt-3 text-3xl font-black">منهجية تشغيل كاملة، وليس مجرد برنامج.</h2>
          <div className="mt-6">
            <CheckList items={[...s.points, "تهيئة كاملة باللغة العربية", "استيراد البيانات وتدريب الفريق", "تجربة مجانية ١٤ يومًا"]} />
          </div>
          <div className="mt-8">
            <StatBand
              stats={[
                { value: "٥ دقائق", label: "لبدء الإعداد" },
                { value: "عربي", label: "واجهة وتقارير" },
                { value: "٢٤/٧", label: "حجز إلكتروني" },
                { value: "ج.م", label: "فوترة مصرية" },
              ]}
            />
          </div>
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-[1.6rem] border bg-white shadow-lg">
            <div className={`bg-gradient-to-r ${s.gradient} p-6 text-white`}>
              <p className="font-black">الخطة الموصى بها</p>
              <p className="text-sm text-white/80">تبدأ معظم {s.ar} من هذه الباقة</p>
            </div>
            <div className="p-6"><CTAButtons /></div>
          </div>
          <div className="mt-4 rounded-[1.6rem] border bg-white p-6 shadow-sm">
            <p className="font-black">حلول ذات صلة</p>
            <div className="mt-3 grid gap-2">
              {related.map((r) => (
                <Link key={r.slug} href={`/solutions/${r.slug}`} className="rounded-xl bg-slate-50 px-4 py-2.5 text-sm font-bold hover:bg-blue-50 hover:text-blue-700">
                  {r.ar} ←
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
      <FinalCta title={`مصمم خصيصًا لـ ${s.ar}.`} />
      <SiteFooter />
    </div>
  );
}
