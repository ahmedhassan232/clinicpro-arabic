import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";
import { BLOG } from "@/lib/content";
import { ArrowLeft, Clock, Share2 } from "lucide-react";

export async function generateStaticParams() { return BLOG.map((b) => ({ slug: b.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = BLOG.find((x) => x.slug === slug);
  return { title: b ? `${b.title} — مدونة كلينيك برو` : "المدونة — كلينيك برو", description: b?.excerpt };
}

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = BLOG.find((x) => x.slug === slug);
  if (!b) notFound();
  const related = BLOG.filter((x) => x.slug !== slug).slice(0, 3);
  return (
    <div><SiteHeader />
      <article>
        <div className={`bg-gradient-to-br ${b.cover} text-white`}><div className="container-x max-w-3xl py-14">
          <Link href="/blog" className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold"><ArrowLeft size={14} /> المدونة</Link>
          <p className="mt-5 flex items-center gap-3 text-xs font-bold text-white/80"><span className="rounded-full bg-white/20 px-3 py-1">{b.category}</span><span className="flex items-center gap-1"><Clock size={13} /> {b.readMin} دقائق</span><span>{b.date}</span></p>
          <h1 className="mt-4 text-3xl font-black leading-tight lg:text-5xl">{b.title}</h1>
          <p className="mt-3 text-white/80">{b.excerpt}</p>
          <p className="mt-4 text-sm font-bold">بقلم فريق كلينيك برو · القاهرة، مصر</p>
        </div></div>
        <div className="container-x max-w-3xl py-10">
          <div className="rounded-[1.6rem] border bg-white p-8 shadow-sm">
            {b.content.split("\n\n").map((para, i) => <p key={i} className="mb-5 leading-[1.9] text-slate-700">{para}</p>)}
            <div className="mt-6 flex items-center justify-between rounded-2xl bg-slate-50 p-4 text-sm font-bold">
              <span>هل كان هذا مفيدًا؟ شاركه مع فريقك</span><span className="flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm"><Share2 size={15} /> مشاركة</span>
            </div>
          </div>
          <div className="mt-8 rounded-[1.6rem] bg-[#0b1b33] p-7 text-white">
            <Eyebrow tone="teal">جرّب النظام الآن</Eyebrow>
            <p className="mt-3 text-xl font-black">طبّق هذه الأدلة داخل كلينيك برو لمدة 14 يومًا مجانًا.</p>
            <div className="mt-4 flex gap-3"><Link href="/register" className="rounded-2xl bg-white px-6 py-3 font-extrabold text-slate-900">ابدأ التجربة</Link><Link href="/book-demo" className="rounded-2xl border border-white/25 px-6 py-3 font-extrabold">احجز عرضًا</Link></div>
          </div>
          <h2 className="mt-10 text-xl font-black">تابع القراءة</h2>
          <div className="mt-4 grid gap-3">{related.map((r) => <Link key={r.slug} href={`/blog/${r.slug}`} className="rounded-2xl border bg-white p-4 font-bold shadow-sm hover:text-blue-700">{r.title} →</Link>)}</div>
        </div>
      </article>
      <FinalCta /><SiteFooter /></div>
  );
}
