import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";
import { CASES } from "@/lib/content";

export const metadata = { title: "قصص النجاح — عيادات مصرية تستخدم كلينيك برو" };

export default function Cases() {
  return (
    <div>
      <SiteHeader />
      <section className="relative overflow-hidden bg-[#0b1b33] py-16 text-white">
        <div className="absolute inset-0 opacity-40" style={{ background: "radial-gradient(500px 260px at 20% 10%, rgba(47,107,255,.5), transparent), radial-gradient(500px 260px at 85% 80%, rgba(20,184,166,.35), transparent)" }} />
        <div className="container-x relative text-center">
          <Eyebrow tone="teal">نتائج ملموسة، وليست وعودًا</Eyebrow>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-black lg:text-6xl">عيادات قاست الفارق بنفسها.</h1>
          <p className="mx-auto mt-3 max-w-xl text-white/70">تخصصات حقيقية، وفروع حقيقية، وأرقام فعلية — من القاهرة الجديدة إلى الإسكندرية.</p>
        </div>
      </section>
      <section className="container-x grid gap-5 py-14 lg:grid-cols-3">
        {CASES.map((c) => (
          <Link key={c.slug} href={`/case-studies/${c.slug}`} className="group overflow-hidden rounded-[1.8rem] border bg-white shadow-sm card-hover">
            <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-teal-500 p-6 text-white">
              <p className="text-xs font-extrabold text-white/75">{c.specialty} · {c.city}</p>
              <p className="mt-2 text-2xl font-black">{c.clinic}</p>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {c.stats.map((s) => (
                  <div key={s.l} className="rounded-xl bg-white/15 p-2.5 text-center backdrop-blur">
                    <p className="font-black">{s.v}</p>
                    <p className="text-[10px]">{s.l}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-6">
              <p className="text-[15px] leading-relaxed text-slate-700">«{c.quote}»</p>
              <p className="mt-4 text-sm font-extrabold">{c.author} <span className="font-medium text-slate-500">· {c.role}</span></p>
              <span className="mt-3 inline-block font-extrabold text-blue-700">اقرأ القصة ←</span>
            </div>
          </Link>
        ))}
      </section>
      <FinalCta title="قد تكون عيادتك قصة النجاح القادمة." />
      <SiteFooter />
    </div>
  );
}
