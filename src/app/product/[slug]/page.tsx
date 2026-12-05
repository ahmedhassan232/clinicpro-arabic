import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, CTAButtons, StatBand, FeatureCards, CheckList, Faq, FinalCta, DashboardMock } from "@/components/landing";
import { PRODUCTS } from "@/lib/content";
import { productAr, productBenefitsAr, productFaqsAr, productFeaturesAr, workflowAr, arabicNumber } from "@/lib/content-ar";
import { ArrowRight, ArrowLeft } from "lucide-react";

export async function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = PRODUCTS.find((x) => x.slug === slug);
  return { title: p ? `${productAr(p.slug).title} — كلينيك برو` : "المنتج — كلينيك برو", description: p ? productAr(p.slug).description : "منتجات لإدارة العيادات والمراكز الطبية باللغة العربية." };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = PRODUCTS.find((x) => x.slug === slug);
  if (!p) notFound();
  const related = PRODUCTS.filter((x) => x.slug !== slug).slice(0, 3);
  const Icon = p.icon;
  const ar = productAr(p.slug);
  const stats = p.stats.map((item, i) => ({
    value: arabicNumber(item.value),
    label: ["أثر تشغيلي", "سرعة إنجاز", "دقة المتابعة", "دعم الفريق"][i] ?? "مؤشر أداء",
  }));
  return (
    <div><SiteHeader />
      <section className={`relative overflow-hidden bg-gradient-to-br ${p.gradient} text-white`}>
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="container-x relative grid gap-10 py-14 lg:grid-cols-[1fr_1fr] lg:py-20">
          <div>
            <Link href="/product" className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold backdrop-blur hover:bg-white/25"><ArrowLeft size={14} /> كل المنتجات</Link>
            <div className="mt-5 flex items-center gap-3">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/20 backdrop-blur"><Icon size={26} /></span>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold backdrop-blur">إدارة العيادة</span>
            </div>
            <h1 className="mt-4 text-4xl font-black leading-tight lg:text-6xl">{ar.title}</h1>
            <p className="mt-3 text-xl font-bold text-white/90">{ar.tagline}</p>
            <p className="mt-4 max-w-xl leading-relaxed text-white/80">{ar.description}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/register" className="rounded-2xl bg-white px-7 py-3.5 font-extrabold text-slate-900 shadow-xl">ابدأ التجربة المجانية</Link>
              <Link href="/book-demo" className="rounded-2xl border border-white/30 bg-white/10 px-7 py-3.5 font-extrabold backdrop-blur">احجز عرضًا توضيحيًا</Link>
            </div>
          </div>
          <div className="rounded-[1.6rem] bg-white p-2 shadow-2xl"><DashboardMock title={`${ar.title} · مساحة العمل`} /></div>
        </div>
      </section>

      <section className="container-x py-14">
        <StatBand stats={stats} />
        <div className="mt-14 grid gap-10 lg:grid-cols-[1.4fr_.9fr]">
          <div>
            <Eyebrow>الإمكانات</Eyebrow>
            <h2 className="mt-3 text-3xl font-black">كل ما يحتاجه فريقك لإدارة {ar.title} بكفاءة.</h2>
            <div className="mt-6"><FeatureCards features={productFeaturesAr(p.slug)} accent={p.color} /></div>
          </div>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[1.6rem] border bg-white p-6 shadow-lg">
              <h3 className="text-lg font-black">قيمة عملية لعيادتك</h3>
              <div className="mt-4"><CheckList items={productBenefitsAr()} /></div>
              <div className="mt-5"><CTAButtons /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y bg-white"><div className="container-x py-14">
        <Eyebrow tone="violet">كيف يعمل</Eyebrow>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {workflowAr().map((w, i) => (
            <div key={i} className="rounded-3xl border bg-slate-50/70 p-6">
              <span className="text-4xl font-black text-slate-200">0{i + 1}</span>
              <p className="mt-2 font-extrabold">{w.step}</p><p className="mt-1 text-sm text-slate-600">{w.desc}</p>
            </div>
          ))}
        </div>
      </div></section>

      <section className="container-x grid gap-8 py-14 lg:grid-cols-2">
        <div><h2 className="text-2xl font-black">أسئلة شائعة</h2><div className="mt-5"><Faq faqs={productFaqsAr()} /></div></div>
        <div>
          <h2 className="text-2xl font-black">منتجات متكاملة</h2>
          <div className="mt-5 grid gap-3">
            {related.map((r) => (
              <Link key={r.slug} href={`/product/${r.slug}`} className="group flex items-center gap-4 rounded-2xl border bg-white p-4 shadow-sm card-hover">
                <span className={`grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br ${r.gradient} text-white font-black`}>→</span>
                <span><span className="block font-extrabold group-hover:text-blue-700">{productAr(r.slug).title}</span><span className="block text-sm text-slate-500">{productAr(r.slug).tagline}</span></span>
                <ArrowRight size={18} className="ms-auto text-slate-300 group-hover:text-blue-600" />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <FinalCta title={`ابدأ إدارة ${ar.title} بخطوات أوضح.`} />
      <SiteFooter /></div>
  );
}
