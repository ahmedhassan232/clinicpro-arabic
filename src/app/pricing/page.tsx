import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, Faq, FinalCta } from "@/components/landing";
import { PLANS, FAQS } from "@/lib/content";
import { formatArabicNumber } from "@/lib/format";
import { Check } from "lucide-react";
import { db } from "@/db";
import { plans } from "@/db/schema";
import { planAr } from "@/lib/content-ar";

export const metadata = { title: "الأسعار بالجنيه المصري — كلينيك برو" };
export const dynamic = "force-dynamic";

export default async function Pricing() {
  let live: any[] = [];
  try { live = await db.select().from(plans).limit(10); } catch { live = []; }
  const show = live.length
    ? live.map((p: any) => {
        const ar = planAr(p.slug);
        return {
        slug: p.slug,
        name: ar.name,
        tagline: ar.tagline,
        monthly: Number(p.priceMonthlyEgp),
        annual: Number(p.priceAnnualEgp),
        doctors: p.maxDoctors,
        branches: p.maxBranches,
        employees: p.maxEmployees,
        patients: p.maxPatients,
        cta: ar.cta,
        featured: p.slug === "professional",
        features: ar.features,
        };
      })
    : PLANS;

  return (
    <div>
      <SiteHeader />
      <section className="hero-glow relative overflow-hidden text-center">
        <div className="container-x py-16 lg:py-20">
          <Eyebrow tone="emerald">الأسعار بالجنيه المصري · شهري أو سنوي</Eyebrow>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-black lg:text-6xl">
            أسعار تغطي تكلفتها <span className="text-gradient">من الأسبوع الثاني.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-slate-600">
            تجربة مجانية ١٤ يومًا لكل خطة. الاشتراك السنوي يوفر ما يعادل شهرين. تُدار الخطط مباشرة من لوحة إدارة المنصة{live.length ? " (محدثة من قاعدة البيانات ✓)" : ""}.
          </p>
          <div className="mt-4 flex justify-center gap-2 text-sm font-bold">
            <Link href="/pricing/compare" className="rounded-full border bg-white px-5 py-2.5 shadow-sm hover:border-blue-300">مقارنة الخطط ←</Link>
            <Link href="/pricing/faq" className="rounded-full border bg-white px-5 py-2.5 shadow-sm hover:border-blue-300">أسئلة الأسعار ←</Link>
          </div>
        </div>
      </section>
      <section className="container-x grid gap-5 pb-14 lg:grid-cols-4">
        {show.map((p: any) => (
          <div key={p.slug} className={`relative flex flex-col rounded-[1.6rem] border p-7 ${p.featured ? "border-blue-600 bg-gradient-to-b from-blue-600 to-blue-500 text-white shadow-2xl" : "bg-white shadow-sm"} card-hover`}>
            {p.featured && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-4 py-1 text-[11px] font-black text-slate-900">الأكثر اختيارًا</span>}
            <p className="text-lg font-black">{p.name}</p>
            <p className={`text-sm ${p.featured ? "text-white/75" : "text-slate-500"}`}>{p.tagline}</p>
            <p className="mt-4 text-4xl font-black">
              {p.monthly === 0 ? "حسب الطلب" : `${formatArabicNumber(p.monthly)} ج.م`}
              {p.monthly !== 0 && <span className="text-sm font-semibold opacity-70"> / شهريًا</span>}
            </p>
            {p.monthly !== 0 && (
              <p className={`text-xs font-bold ${p.featured ? "text-white/75" : "text-slate-500"}`}>
                أو {formatArabicNumber(p.annual)} ج.م / سنويًا
              </p>
            )}
            <div className={`mt-3 grid grid-cols-2 gap-2 text-center text-[11px] font-extrabold ${p.featured ? "text-white" : "text-slate-600"}`}>
              <span className={`rounded-xl px-2 py-1.5 ${p.featured ? "bg-white/15" : "bg-slate-100"}`}>{p.doctors >= 999 ? "∞" : formatArabicNumber(p.doctors)} أطباء</span>
              <span className={`rounded-xl px-2 py-1.5 ${p.featured ? "bg-white/15" : "bg-slate-100"}`}>{p.branches >= 999 ? "∞" : formatArabicNumber(p.branches)} فروع</span>
            </div>
            <ul className="mt-4 grid flex-1 gap-2 text-[13.5px] font-medium">
              {(p.features || []).map((f: string) => (
                <li key={f} className="flex gap-2">
                  <Check size={15} strokeWidth={3} className={p.featured ? "text-emerald-300" : "text-emerald-600"} />{f}
                </li>
              ))}
            </ul>
            <Link href="/register" className={`mt-6 rounded-2xl py-3 text-center text-sm font-extrabold ${p.featured ? "bg-white text-blue-700" : "bg-slate-900 text-white hover:bg-blue-700"}`}>{p.cta}</Link>
          </div>
        ))}
      </section>
      <section className="container-x grid gap-8 pb-14 lg:grid-cols-2">
        <div className="rounded-[1.6rem] border bg-white p-7 shadow-sm">
          <h2 className="text-xl font-black">إضافات اختيارية</h2>
          <div className="mt-4 grid gap-3 text-sm">
            {[
              ["باقة رسائل قصيرة — ١,٠٠٠ رسالة", "٣٥٠ ج.م"],
              ["فرع إضافي", "٤٠٠ ج.م / شهريًا"],
              ["٥ أطباء إضافيين", "٥٠٠ ج.م / شهريًا"],
              ["نطاق مخصص وهوية خاصة", "١,٥٠٠ ج.م لمرة واحدة"],
              ["نقل البيانات", "مجانًا مع الاشتراك السنوي"],
            ].map(([t, pr]) => (
              <div key={t} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 font-bold">
                <span>{t}</span>
                <span className="text-blue-700">{pr}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-black">أسئلة حول الأسعار</h2>
          <div className="mt-4"><Faq faqs={FAQS.slice(0, 4)} /></div>
        </div>
      </section>
      <FinalCta />
      <SiteFooter />
    </div>
  );
}
