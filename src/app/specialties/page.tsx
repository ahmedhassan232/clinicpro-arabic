import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";
import { SPECIALTIES } from "@/lib/content";

export const metadata = { title: "التخصصات الطبية — كلينيك برو" };

export default function SpecIndex() {
  return (
    <div>
      <SiteHeader />
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0b1b33] via-[#14305e] to-[#0e5a5e] text-white">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="container-x relative py-16 text-center lg:py-24">
          <Eyebrow tone="teal">٣٠ تخصصًا · قوالب مخصصة لكل تخصص</Eyebrow>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-black lg:text-6xl">
            ليس نموذجًا واحدًا للجميع. <span className="text-teal-300">ثلاثون دليل تشغيل سريريًا.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-white/70">
            مخطط الأسنان لطب الأسنان، وخرائط الجسم للجلدية، ومنحنيات النمو للأطفال. كل تخصص له مساراته وفوترته وتقاريره الخاصة.
          </p>
        </div>
      </section>
      <section className="container-x grid grid-cols-1 gap-4 py-14 sm:grid-cols-2 lg:grid-cols-3">
        {SPECIALTIES.map((s) => (
          <Link key={s.slug} href={`/specialties/${s.slug}`} className="group relative overflow-hidden rounded-[1.6rem] border bg-white p-6 shadow-sm card-hover">
            <div className="h-24 rounded-2xl" style={{ background: `linear-gradient(135deg, ${s.color}, ${s.color}55)` }} />
            <span className="-mt-8 grid h-14 w-14 place-items-center rounded-2xl bg-white text-2xl shadow-lg">◈</span>
            <h2 className="mt-3 text-lg font-black group-hover:text-blue-700">{s.ar}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
            <span className="mt-3 inline-block text-sm font-extrabold" style={{ color: s.color }}>استكشف التخصص ←</span>
          </Link>
        ))}
      </section>
      <FinalCta title="تخصصك جاهز للعمل من اليوم الأول." />
      <SiteFooter />
    </div>
  );
}
