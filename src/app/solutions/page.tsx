import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";
import { SOLUTIONS } from "@/lib/content";

export const metadata = { title: "حلول حسب نوع العيادة — كلينيك برو" };

export default function Solutions() {
  return (
    <div>
      <SiteHeader />
      <section className="hero-glow relative overflow-hidden">
        <div className="absolute inset-0 bg-dots opacity-60" />
        <div className="container-x relative py-16 text-center lg:py-20">
          <Eyebrow tone="amber">من العيادة الفردية إلى المجموعة الطبية</Eyebrow>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-black lg:text-6xl">
            كلينيك برو المناسب <span className="text-gradient">لحجمك.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            الطبيب المستقل يحتاج البساطة، والمستشفى يحتاج التحكم. اختر الحل المناسب ويمكنك الترقية في أي وقت.
          </p>
        </div>
      </section>
      <section className="container-x grid gap-5 py-14 md:grid-cols-2">
        {SOLUTIONS.map((s) => (
          <Link key={s.slug} href={`/solutions/${s.slug}`} className="group relative overflow-hidden rounded-[1.8rem] bg-[#0b1b33] p-8 text-white card-hover">
            <div className={`absolute inset-0 bg-gradient-to-br ${s.gradient} opacity-90`} />
            <div className="absolute inset-0 bg-grid opacity-20" />
            <div className="relative">
              <h2 className="text-2xl font-black">{s.ar}</h2>
              <p className="mt-2 text-white/85">{s.desc}</p>
              <ul className="mt-4 grid gap-2">
                {s.points.slice(0, 3).map((pt) => (
                  <li key={pt} className="flex gap-2 text-sm font-semibold"><span>✓</span>{pt}</li>
                ))}
              </ul>
              <span className="mt-5 inline-block rounded-2xl bg-white px-5 py-2.5 text-sm font-extrabold text-slate-900">استكشف الحل ←</span>
            </div>
          </Link>
        ))}
      </section>
      <FinalCta />
      <SiteFooter />
    </div>
  );
}
