import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";
import { CASES } from "@/lib/content";
import { formatArabicNumber } from "@/lib/format";
import { ArrowRight } from "lucide-react";

export async function generateStaticParams() { return CASES.map((c) => ({ slug: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = CASES.find((x) => x.slug === slug);
  return { title: c ? `${c.clinic} — قصة نجاح كلينيك برو` : "قصة نجاح — كلينيك برو" };
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = CASES.find((x) => x.slug === slug);
  if (!c) notFound();
  return (
    <div>
      <SiteHeader />
      <section className="bg-gradient-to-br from-[#0b1b33] to-blue-900 text-white">
        <div className="container-x max-w-4xl py-14">
          <Link href="/case-studies" className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold">
            <ArrowRight size={14} /> جميع قصص النجاح
          </Link>
          <p className="mt-5 text-xs font-extrabold text-white/70">
            {c.specialty} · {c.city} · {formatArabicNumber(c.doctors)} أطباء · {formatArabicNumber(c.branches)} فروع
          </p>
          <h1 className="mt-3 text-4xl font-black lg:text-5xl">{c.clinic}</h1>
          <blockquote className="mt-5 rounded-2xl border border-white/15 bg-white/10 p-6 text-lg backdrop-blur">
            «{c.quote}» — {c.author}، {c.role}
          </blockquote>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {c.stats.map((s) => (
              <div key={s.l} className="rounded-2xl bg-white p-4 text-center text-slate-900">
                <p className="text-2xl font-black text-blue-700">{s.v}</p>
                <p className="text-xs font-bold text-slate-500">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="container-x max-w-4xl py-10">
        <div className="rounded-[1.6rem] border bg-white p-8 shadow-sm">
          <Eyebrow>قصتنا مع العيادة</Eyebrow>
          <p className="mt-4 text-lg leading-relaxed text-slate-700">{c.story}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              ["قبل النظام", "سجلات ورقية ورسائل متفرقة ونسبة غياب ٢٤٪ وإغلاق شهري مرهق."],
              ["مرحلة الانتقال", "استيراد منظم خلال ٤ أيام وتجهيز قوالب التخصص وتدريب الفريق بالعربية."],
              ["بعد كلينيك برو", "طوابير هادئة، وإيرادات مطابقة بدقة، وحجوزات إلكترونية على مدار الساعة."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-2xl bg-slate-50 p-5">
                <p className="font-black">{t}</p>
                <p className="mt-1 text-sm text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <FinalCta />
      <SiteFooter />
    </div>
  );
}
