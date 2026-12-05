import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, CTAButtons, StatBand, Testimonials, Faq, FinalCta, DashboardMock } from "@/components/landing";
import { PRODUCTS, SPECIALTIES, SOLUTIONS, PLANS, FAQS } from "@/lib/content";
import { IMAGES } from "@/lib/utils";
import { CalendarClock, FileHeart, Wallet, Globe2, Building2, BellRing, Star, Check, ArrowRight } from "lucide-react";

export const metadata = { title: "كلينيك برو — أدِر عيادتك وارتقِ برعايتك الصحية" };

const icons = [CalendarClock, FileHeart, Wallet, Globe2, Building2, BellRing];

export default function Home() {
  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* HERO */}
      <section className="hero-glow relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-60" />
        <div className="container-x relative grid items-center gap-10 py-14 lg:grid-cols-[1.05fr_.95fr] lg:py-20">
          <div className="animate-fadeUp">
            <Eyebrow>🇪🇬 مصمم للرعاية الصحية في مصر</Eyebrow>
            <h1 className="mt-5 text-[2.6rem] font-black leading-[1.15] lg:text-[3.9rem]">
              أدِر عيادتك.<br /><span className="text-gradient">وارتقِ برعايتك الصحية.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-slate-600">
              المواعيد، السجلات الطبية، الحسابات، بوابة المريض وتطبيقات الهاتف — منصة متكاملة للأطباء والعيادات والمراكز الطبية والمستشفيات في مصر.
            </p>
            <div className="mt-7"><CTAButtons /></div>
            <div className="mt-7 flex flex-wrap items-center gap-4 text-sm">
              <span className="flex items-center gap-1.5 font-bold">
                <span className="flex text-amber-400">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={15} fill="currentColor" />)}</span>
                ٤.٩ / ٥ من أكثر من ١,٢٠٠ عيادة
              </span>
              <span className="hidden h-4 w-px bg-slate-300 sm:block" />
              <span className="font-semibold text-slate-500">تجربة مجانية ١٤ يومًا · بدون بطاقة · إعداد في ٥ دقائق</span>
            </div>
            <div className="mt-6 flex flex-wrap gap-2 text-[12px] font-bold text-slate-600">
              {["بدون حجوزات مزدوجة", "سجل طبي في ٩٠ ثانية", "حسابات بالجنيه المصري", "حجز إلكتروني فوري"].map((ar) => (
                <span key={ar} className="flex items-center gap-1.5 rounded-full border bg-white px-3 py-1.5 shadow-sm">
                  <Check size={13} className="text-emerald-600" strokeWidth={3} />{ar}
                </span>
              ))}
            </div>
          </div>
          <div className="animate-fadeUp stagger-2">
            <div className="animate-floaty"><DashboardMock /></div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[["٤٨", "كشفًا اليوم"], ["١٨,٤٠٠ ج.م", "إيرادات اليوم"], ["-٤٢٪", "تراجع الغياب"]].map(([v, l]) => (
                <div key={l} className="rounded-2xl border bg-white/80 p-3.5 text-center shadow-sm backdrop-blur">
                  <p className="text-lg font-black">{v}</p>
                  <p className="text-[11.5px] font-semibold text-slate-500">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* trusted by marquee */}
        <div className="relative border-y bg-white/70 py-4 backdrop-blur">
          <div className="container-x flex items-center gap-6 overflow-hidden">
            <span className="shrink-0 text-xs font-extrabold text-slate-400">موثوق من</span>
            <div className="flex min-w-0 flex-1 overflow-hidden">
              <div className="animate-marquee flex shrink-0 gap-10 pe-10 text-sm font-extrabold text-slate-500">
                {[
                  "عيادات كايرو سمايل للأسنان",
                  "مركز النيل للجلدية",
                  "رعاية الأسرة بالمعادي",
                  "عيادة الإسكندرية للقلب",
                  "مركز أطفالنا لطب الأطفال",
                  "مركز النور للعيون",
                  "مجموعة الشفاء الطبية",
                  "سلسلة معامل الدلتا",
                  "عيادات كايرو سمايل للأسنان",
                  "مركز النيل للجلدية",
                  "رعاية الأسرة بالمعادي",
                  "عيادة الإسكندرية للقلب",
                ].map((c, i) => <span key={i} className="whitespace-nowrap">✦ {c}</span>)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="container-x py-16">
        <div className="grid items-end justify-between gap-4">
          <div>
            <Eyebrow tone="teal">لماذا كلينيك برو</Eyebrow>
            <h2 className="mt-4 max-w-xl text-3xl font-black lg:text-4xl">
              منصة واحدة. لكل مسارات العيادة. <span className="text-gradient">بلا فوضى.</span>
            </h2>
          </div>
          <Link href="/product" className="font-bold text-blue-700 hover:underline">استكشف جميع المنتجات ←</Link>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.slice(0, 6).map((p, i) => {
            const Icon = icons[i % icons.length];
            return (
              <Link key={p.slug} href={`/product/${p.slug}`} className="group rounded-3xl border bg-white p-6 shadow-sm card-hover">
                <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${p.gradient} text-white shadow-lg`}><Icon size={22} /></span>
                <h3 className="mt-4 text-lg font-extrabold group-hover:text-blue-700">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{p.tagline}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-blue-700">
                  اعرف المزيد <ArrowRight size={15} className="transition group-hover:-translate-x-1 rtl:rotate-180" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS + IMAGE */}
      <section className="border-y bg-white">
        <div className="container-x grid items-center gap-10 py-16 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-[1.8rem] shadow-2xl">
            <img src={IMAGES.heroDoctor} alt="طبيب يستخدم نظام كلينيك برو" className="h-[420px] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1b33]/80 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-center gap-3 rounded-2xl bg-white/95 p-4 shadow-xl backdrop-blur">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-emerald-100 text-2xl">▶</span>
              <div>
                <p className="text-sm font-extrabold">شاهد: يوم عمل كامل داخل كلينيك برو</p>
                <p className="text-xs text-slate-500">٢:١٤ دقيقة · شرح كامل بالعربية</p>
              </div>
              <Link href="/book-demo" className="ms-auto rounded-full bg-blue-600 px-4 py-2 text-xs font-extrabold text-white">احجز عرضًا</Link>
            </div>
          </div>
          <div>
            <Eyebrow tone="violet">كيف يعمل النظام</Eyebrow>
            <h2 className="mt-4 text-3xl font-black lg:text-4xl">تشغيل خلال يوم واحد. وراحة دائمة لفريقك.</h2>
            <div className="mt-6 grid gap-4">
              {[
                ["٠١", "أنشئ عيادتك", "المؤسسة والفروع وساعات العمل والعطلات والخدمات — بإرشاد عربي خطوة بخطوة."],
                ["٠٢", "ادعُ فريقك", "الأطباء والاستقبال والمحاسبون بصلاحيات دقيقة لكل دور."],
                ["٠٣", "احجز وعالج وحصّل", "المواعيد والسجل الطبي والوصفات والتحاليل والفواتير في مسار واحد متصل."],
                ["٠٤", "انمُ برؤية واضحة", "تقارير الفروع والأطباء والأداء المالي تدعم كل قرار."],
              ].map(([n, t, d]) => (
                <div key={n} className="flex gap-4 rounded-2xl border bg-slate-50/60 p-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-700 to-teal-500 font-black text-white">{n}</span>
                  <div><p className="font-extrabold">{t}</p><p className="mt-1 text-sm text-slate-600">{d}</p></div>
                </div>
              ))}
            </div>
            <div className="mt-6"><CTAButtons /></div>
          </div>
        </div>
      </section>

      {/* SPECIALTIES */}
      <section className="container-x py-16">
        <div className="text-center">
          <Eyebrow>أكثر من ٣٠ تخصصًا</Eyebrow>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-black lg:text-4xl">
            مصمم لكل تخصص. <span className="text-gradient">وليس قالبًا جامدًا.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">كل تخصص يحصل على قوالبه ومسارات عمله وفوترته وتقاريره الخاصة.</p>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {SPECIALTIES.slice(0, 12).map((s) => (
            <Link key={s.slug} href={`/specialties/${s.slug}`} className="rounded-3xl border bg-white p-5 text-center shadow-sm card-hover">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl text-white text-xl font-black" style={{ background: s.color }}>◈</span>
              <p className="mt-3 text-sm font-extrabold">{s.ar}</p>
            </Link>
          ))}
        </div>
        <div className="mt-6 text-center">
          <Link href="/specialties" className="inline-flex items-center gap-2 rounded-2xl border bg-white px-6 py-3 font-bold shadow-sm hover:border-blue-300">
            عرض جميع التخصصات <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
        </div>
      </section>

      {/* MOBILE + PORTAL */}
      <section className="border-y bg-gradient-to-br from-[#0b1b33] via-[#12305e] to-[#0e4d5e] text-white">
        <div className="container-x grid items-center gap-10 py-16 lg:grid-cols-2">
          <div>
            <Eyebrow tone="teal">📱 تطبيقات الطبيب والمريض</Eyebrow>
            <h2 className="mt-4 text-3xl font-black lg:text-4xl">عيادتك في جيب كل طبيب ومريض.</h2>
            <p className="mt-3 text-white/70">تطبيق كلينيك برو للطبيب وتطبيق كلينيك برو للمريض يشاركان نفس الخادم والصلاحيات والأمان مع واجهة عربية متكاملة.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[["تطبيق الطبيب", "الجدول والكشوفات والوصفات والتحاليل"], ["تطبيق المريض", "الحجز والسجلات والوصفات والمدفوعات"]].map(([t, d]) => (
                <div key={t} className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                  <p className="font-extrabold">{t}</p>
                  <p className="mt-1 text-sm text-white/70">{d}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex gap-3">
              <Link href="/download/doctor" className="rounded-2xl bg-white px-6 py-3 font-extrabold text-slate-900">احصل على تطبيق الطبيب</Link>
              <Link href="/download/patient" className="rounded-2xl border border-white/25 bg-white/10 px-6 py-3 font-extrabold">احصل على تطبيق المريض</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              ["جدول اليوم", ["١٠:٣٠ مريم ✓", "١٠:٥٠ عمر ●", "١١:١٠ هدى ○"]],
              ["حجز المريض", ["طب الأسنان ←", "د. سلمى ←", "اليوم ٦:٣٠م ✓"]],
            ].map(([t, items]: any, i: number) => (
              <div key={i} className="rounded-[1.6rem] border border-white/15 bg-white/95 p-5 text-slate-900 shadow-2xl">
                <p className="text-xs font-extrabold text-slate-500">{t}</p>
                <div className="mt-3 grid gap-2">{items.map((x: string, j: number) => <p key={j} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold">{x}</p>)}</div>
                <div className="mx-auto mt-4 h-1.5 w-24 rounded-full bg-slate-200" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOLUTIONS */}
      <section className="container-x py-16">
        <Eyebrow tone="amber">حلول حسب حجم العيادة</Eyebrow>
        <h2 className="mt-4 max-w-xl text-3xl font-black lg:text-4xl">
          مصمم لأسلوب <span className="text-gradient">ممارستك</span> الطبية.
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SOLUTIONS.slice(0, 6).map((s) => (
            <Link key={s.slug} href={`/solutions/${s.slug}`} className="group relative overflow-hidden rounded-3xl border bg-white p-6 shadow-sm card-hover">
              <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${s.gradient}`} />
              <h3 className="text-lg font-extrabold group-hover:text-blue-700">{s.ar}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* PRICING PREVIEW */}
      <section className="border-y bg-white">
        <div className="container-x py-16">
          <div className="text-center">
            <Eyebrow tone="emerald">الأسعار · بالجنيه المصري</Eyebrow>
            <h2 className="mt-4 text-3xl font-black lg:text-4xl">أسعار واضحة بالجنيه المصري.</h2>
            <p className="mt-2 text-slate-600">اشتراك شهري أو سنوي مرن يناسب جميع العيادات والمراكز.</p>
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-4">
            {PLANS.map((p) => (
              <div key={p.slug} className={`relative rounded-3xl border p-6 ${p.featured ? "border-blue-600 bg-gradient-to-b from-blue-50 to-white shadow-xl" : "bg-white shadow-sm"} card-hover`}>
                {p.featured && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-4 py-1 text-[11px] font-extrabold text-white">الأكثر اختيارًا</span>}
                <p className="font-extrabold">{p.name}</p>
                <p className="text-xs text-slate-500">{p.tagline}</p>
                <p className="mt-3 text-3xl font-black">
                  {p.monthly === 0 ? "حسب الطلب" : `${new Intl.NumberFormat("ar-EG").format(p.monthly)} ج.م`}
                  {p.monthly !== 0 && <span className="text-sm font-semibold text-slate-500"> / شهريًا</span>}
                </p>
                <ul className="mt-4 grid gap-2 text-[13px] font-medium text-slate-600">
                  {p.features.slice(0, 4).map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check size={14} className="mt-0.5 shrink-0 text-emerald-600" strokeWidth={3} />{f}
                    </li>
                  ))}
                </ul>
                <Link href="/pricing" className={`mt-5 block rounded-2xl py-2.5 text-center text-sm font-extrabold ${p.featured ? "bg-blue-600 text-white" : "border hover:border-blue-300"}`}>{p.cta}</Link>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link href="/pricing/compare" className="font-bold text-blue-700 hover:underline">مقارنة جميع الخطط بالتفصيل ←</Link>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS + FAQ */}
      <section className="container-x grid gap-10 py-16 lg:grid-cols-[1.2fr_.8fr]">
        <div>
          <Eyebrow tone="rose">محبوب في جميع أنحاء مصر</Eyebrow>
          <h2 className="mt-4 text-3xl font-black">
            العيادات التي انتقلت إلينا <span className="text-gradient">لم تعد للورق أبدًا.</span>
          </h2>
          <div className="mt-6">
            <Testimonials
              items={[
                { name: "د. سلمى المصري", role: "مؤسسة العيادة", clinic: "كايرو سمايل للأسنان", quote: "انخفضت حالات عدم الحضور من ٢٤٪ إلى ٩٪ خلال ٦٠ يومًا، وأصبحت دفعات الزراعة تتطابق بسهولة دون جداول معقدة." },
                { name: "د. كريم عادل", role: "المدير الطبي", clinic: "مركز النيل للجلدية", quote: "باقات الليزر والمتابعة الدورية تعمل تلقائيًا، وتوثيق الكشف الطبي يتم في ثوانٍ معدودة." },
                { name: "م. منى حسن", role: "مديرة التشغيل", clinic: "رعاية الأسرة بالمعادي", quote: "ثلاثة فروع في نظام واحد. الإدارة تتابع الإيرادات والمصروفات لكل فرع كل صباح بدقة." },
              ]}
            />
          </div>
        </div>
        <div>
          <h3 className="text-xl font-black">الأسئلة الشائعة</h3>
          <div className="mt-4"><Faq faqs={FAQS.slice(0, 5)} /></div>
          <Link href="/faq" className="mt-4 inline-block font-bold text-blue-700 hover:underline">جميع الأسئلة الشائعة ←</Link>
        </div>
      </section>

      {/* STATS */}
      <section className="container-x pb-16">
        <StatBand
          stats={[
            { value: "+١,٢٠٠", label: "عيادة ومركز طبي" },
            { value: "٤.٢ مليون", label: "موعد تم حجزه" },
            { value: "٨٦٠ مليون ج.م", label: "فواتير صادرة عبر كلينيك برو" },
            { value: "٩٩.٩٪", label: "استقرار التشغيل" },
          ]}
        />
      </section>

      <FinalCta />
      <SiteFooter />
    </div>
  );
}
