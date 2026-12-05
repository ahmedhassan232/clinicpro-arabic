import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";
import { BLOG } from "@/lib/content";

export const metadata = { title: "المدونة — نمو العيادات والتشغيل الرعاية الصحية" };

export default function Blog() {
  const [first, ...rest] = BLOG;
  return (
    <div><SiteHeader />
      <section className="hero-glow py-14"><div className="container-x">
        <Eyebrow>مدونة كلينيك برو</Eyebrow>
        <h1 className="mt-4 max-w-2xl text-4xl font-black lg:text-6xl">أدلة عملية <span className="text-gradient">لعيادات أفضل.</span></h1>
        <p className="mt-3 max-w-xl text-slate-600">تشغيل العيادات والسجلات الطبية والحسابات والنمو — من واقع عيادات مصرية حقيقية.</p>
      </div></section>
      <section className="container-x pb-14">
        <Link href={`/blog/${first.slug}`} className="group grid overflow-hidden rounded-[1.8rem] border bg-white shadow-lg lg:grid-cols-2">
          <div className={`min-h-[280px] bg-gradient-to-br ${first.cover} p-8 text-white`}><span className="rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold backdrop-blur">{first.category}</span><p className="mt-20 text-5xl font-black opacity-30">✦</p></div>
          <div className="p-8"><p className="text-xs font-bold text-slate-400">{first.date} · {first.readMin} دقائق قراءة</p><h2 className="mt-2 text-2xl font-black group-hover:text-blue-700 lg:text-3xl">{first.title}</h2><p className="mt-3 text-slate-600">{first.excerpt}</p><span className="mt-4 inline-block font-extrabold text-blue-700">قراءة المقال ←</span></div>
        </Link>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((b) => (
            <Link key={b.slug} href={`/blog/${b.slug}`} className="group overflow-hidden rounded-3xl border bg-white shadow-sm card-hover">
              <div className={`h-36 bg-gradient-to-br ${b.cover} p-5`}><span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-extrabold">{b.category}</span></div>
              <div className="p-5"><p className="text-[11px] font-bold text-slate-400">{b.date} · {b.readMin} دقائق</p><h3 className="mt-1 font-extrabold group-hover:text-blue-700">{b.title}</h3><p className="mt-2 text-sm text-slate-600">{b.excerpt}</p></div>
            </Link>
          ))}
        </div>
      </section>
      <FinalCta /><SiteFooter /></div>
  );
}
