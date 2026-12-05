import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, CTAButtons, CheckList, Faq, FinalCta } from "@/components/landing";
import { SPECIALTIES } from "@/lib/content";
import { specialtyAr, specialtyDescriptionAr, specialtyTemplatesAr } from "@/lib/content-ar";
import { ArrowLeft, CalendarClock, FileHeart, Wallet, BarChart3 } from "lucide-react";

export async function generateStaticParams() {
  return SPECIALTIES.map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = SPECIALTIES.find((x) => x.slug === slug);
  return { title: s ? `${specialtyAr(s.slug)} — كلينيك برو` : "التخصصات الطبية — كلينيك برو", description: s ? specialtyDescriptionAr(s.slug) : "نظام عربي لإدارة التخصصات الطبية." };
}

export default async function SpecPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = SPECIALTIES.find((x) => x.slug === slug);
  if (!s) notFound();
  const specialtyName = specialtyAr(s.slug);
  const tpl = specialtyTemplatesAr(slug);
  const related = SPECIALTIES.filter((x) => x.slug !== slug).slice(0, 6);
  return (
    <div><SiteHeader />
      <section className="relative overflow-hidden text-white" style={{ background: `linear-gradient(135deg, #0b1b33, ${s.color})` }}>
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="container-x relative grid gap-10 py-14 lg:grid-cols-[1.1fr_.9fr] lg:py-20">
          <div>
            <Link href="/specialties" className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold backdrop-blur"><ArrowLeft size={14} /> كل التخصصات</Link>
            <p className="mt-5 text-sm font-extrabold uppercase tracking-[0.2em] text-white/60">{s.ar}</p>
            <h1 className="mt-2 text-4xl font-black lg:text-6xl">إدارة {specialtyName} مع كلينيك برو</h1>
            <p className="mt-4 max-w-xl text-white/80">{specialtyDescriptionAr(slug)}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/register" className="rounded-2xl bg-white px-7 py-3.5 font-extrabold text-slate-900">ابدأ التجربة المجانية</Link>
              <Link href="/book-demo" className="rounded-2xl border border-white/30 bg-white/10 px-7 py-3.5 font-extrabold">احجز عرضًا توضيحيًا</Link>
            </div>
          </div>
          <div className="rounded-[1.6rem] bg-white p-6 text-slate-900 shadow-2xl">
            <p className="text-xs font-extrabold text-slate-400">نموذج زيارة {specialtyName}</p>
            <div className="mt-3 grid gap-2">
              {tpl.map((t) => <p key={t} className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm font-bold"><span className="grid h-6 w-6 place-items-center rounded-full text-white" style={{ background: s.color }}>✓</span>{t}</p>)}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[["٢٠ دقيقة", "مدة الزيارة"], ["ترميز طبي", "توثيق التشخيص"], ["عربي", "تقارير المريض"]].map(([v, l]) => <div key={l} className="rounded-xl border p-2.5"><p className="font-black">{v}</p><p className="text-[11px] text-slate-500">{l}</p></div>)}
            </div>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-8 py-14 lg:grid-cols-[1.4fr_.9fr]">
        <div>
          <Eyebrow>سير العمل في تخصص {specialtyName}</Eyebrow>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              [CalendarClock, "المواعيد", `أنواع الزيارات ومددها ومواعيد المتابعة المناسبة لتخصص ${specialtyName}.`],
              [FileHeart, "السجلات والنماذج", `${tpl[0]} مع الفحص والتشخيص وملاحظات الزيارة.`],
              [Wallet, "الحسابات", "رسوم الكشف والإجراءات والخدمات ومتابعة المدفوعات."],
              [BarChart3, "التقارير", "مؤشرات الزيارات والخدمات وأداء الفريق الطبي."],
            ].map(([Icon, t, d]: any, i: number) => (
              <div key={i} className="rounded-3xl border bg-white p-6 shadow-sm card-hover">
                <span className="grid h-11 w-11 place-items-center rounded-2xl text-white" style={{ background: s.color }}><Icon size={20} /></span>
                <p className="mt-3 font-extrabold">{t}</p><p className="mt-1 text-sm text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[1.6rem] border bg-white p-6 shadow-lg">
            <h3 className="font-black">أدوات تخصص {specialtyName}</h3>
            <div className="mt-4"><CheckList items={[...tpl, "الحجز الإلكتروني والتذكير بالمواعيد", "تقارير عربية واضحة للمريض"]} /></div>
            <div className="mt-5"><CTAButtons /></div>
          </div>
        </div>
      </section>

      <section className="border-y bg-white"><div className="container-x py-12">
        <h2 className="text-2xl font-black">تخصصات مرتبطة</h2>
        <div className="mt-5 flex flex-wrap gap-2">
          {related.map((r) => <Link key={r.slug} href={`/specialties/${r.slug}`} className="rounded-full border px-4 py-2 text-sm font-bold hover:border-blue-400 hover:text-blue-700">{specialtyAr(r.slug)}</Link>)}
        </div>
        <div className="mt-8"><Faq faqs={[{ q: `هل يمكن تهيئة نموذج ${specialtyName}؟`, a: "يمكن ضبط الحقول والإجراءات المطلوبة بما يتناسب مع طريقة عمل العيادة." }, { q: "هل يمكن نقل ملفات المرضى الحالية؟", a: "يمكن استيراد البيانات بعد مراجعتها والتحقق من عدم تكرار الملفات." }]} /></div>
      </div></section>
      <FinalCta title={`أدر عيادة ${specialtyName} بخطوات أوضح.`} />
      <SiteFooter /></div>
  );
}
