import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";
import { PRODUCTS } from "@/lib/content";
import { formatArabicNumber } from "@/lib/format";
import { ArrowRight } from "lucide-react";

export const metadata = { title: "المنتجات — كلينيك برو" };

export default function Products() {
  return (
    <div>
      <SiteHeader />
      <section className="hero-glow relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="container-x relative py-16 text-center lg:py-20">
          <Eyebrow>١٨ وحدة متكاملة · اشتراك واحد</Eyebrow>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-black lg:text-6xl">
            كل قسم في عيادتك. <span className="text-gradient">في منصة واحدة هادئة.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            من الحجوزات إلى السجل الطبي والحسابات وتطبيقات الهاتف — اختر الوحدات التي تحتاجها اليوم، وتوسع كلما نمت عيادتك.
          </p>
          <div className="mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["١٨", "وحدة تشغيلية"],
              ["+٣٠", "قالب تخصصي"],
              ["٥", "قنوات تواصل"],
              ["٢", "تطبيقا هاتف"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-2xl border bg-white p-4 shadow-sm">
                <p className="text-2xl font-black">{v}</p>
                <p className="text-xs font-bold text-slate-500">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="container-x grid gap-5 py-14 md:grid-cols-2">
        {PRODUCTS.map((p, i) => (
          <Link
            key={p.slug}
            href={`/product/${p.slug}`}
            className={`group relative overflow-hidden rounded-[1.6rem] border bg-white p-7 shadow-sm card-hover ${i % 3 === 0 ? "md:col-span-2 md:grid md:grid-cols-[1fr_1fr] md:gap-8" : ""}`}
          >
            <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${p.gradient}`} />
            <div>
              <span className={`inline-grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${p.gradient} font-black text-white`}>
                {formatArabicNumber(i + 1)}
              </span>
              <h2 className="mt-4 text-2xl font-black group-hover:text-blue-700">{p.title}</h2>
              <p className="mt-1 font-bold" style={{ color: p.color }}>{p.tagline}</p>
              <p className="mt-3 text-[14.5px] leading-relaxed text-slate-600">{p.description}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 font-extrabold text-blue-700">
                استعراض الوحدة <ArrowRight size={16} className="transition group-hover:-translate-x-1 rtl:rotate-180" />
              </span>
            </div>
            {i % 3 === 0 && (
              <div className="mt-5 grid grid-cols-2 gap-2 md:mt-0">
                {p.stats.map((s) => (
                  <div key={s.label} className="rounded-2xl bg-slate-50 p-4 text-center">
                    <p className="text-xl font-black">{s.value}</p>
                    <p className="text-[11px] font-bold text-slate-500">{s.label}</p>
                  </div>
                ))}
              </div>
            )}
          </Link>
        ))}
      </section>
      <FinalCta title="ابدأ بوحدة واحدة. وتوسع إلى ثماني عشرة وحدة." />
      <SiteFooter />
    </div>
  );
}
