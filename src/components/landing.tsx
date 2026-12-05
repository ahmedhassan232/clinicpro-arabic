import Link from "next/link";
import { ReactNode } from "react";
import { ArrowRight, Check, Star, Quote } from "lucide-react";
import { cn } from "@/lib/utils";

export function Eyebrow({ children, tone = "blue" }: { children: ReactNode; tone?: string }) {
  const map: Record<string, string> = {
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    teal: "bg-teal-50 text-teal-700 border-teal-200",
    violet: "bg-violet-50 text-violet-700 border-violet-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    rose: "bg-rose-50 text-rose-700 border-rose-200",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-extrabold", map[tone] || map.blue)}>
      {children}
    </span>
  );
}

export function CTAButtons({ primary = "/register", secondary = "/book-demo" }: { primary?: string; secondary?: string }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Link href={primary} className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-teal-500 px-7 py-3.5 text-[15px] font-extrabold text-white shadow-xl shadow-blue-600/25 transition hover:shadow-blue-600/40">
        ابدأ التجربة المجانية <ArrowRight size={17} className="transition group-hover:-translate-x-1 rtl:rotate-180" />
      </Link>
      <Link href={secondary} className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-7 py-3.5 text-[15px] font-extrabold text-slate-800 transition hover:border-blue-300 hover:text-blue-700">
        احجز عرضًا توضيحيًا
      </Link>
    </div>
  );
}

export function StatBand({ stats }: { stats: { value: string; label: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((s, i) => (
        <div key={i} className="rounded-3xl border border-slate-200/80 bg-white p-5 text-center shadow-sm card-hover">
          <p className="text-3xl font-black text-slate-900">{s.value}</p>
          <p className="mt-1 text-[13px] font-semibold text-slate-500">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

export function FeatureCards({ features, accent = "#0a53e8" }: { features: { title: string; desc: string }[]; accent?: string }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {features.map((f, i) => (
        <div key={i} className="group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm card-hover">
          <span className="grid h-11 w-11 place-items-center rounded-2xl text-white font-black" style={{ background: `linear-gradient(135deg, ${accent}, ${accent}99)` }}>
            {new Intl.NumberFormat("ar-EG", { minimumIntegerDigits: 2 }).format(i + 1)}
          </span>
          <h3 className="mt-4 text-[17px] font-extrabold text-slate-900">{f.title}</h3>
          <p className="mt-2 text-[14px] leading-relaxed text-slate-600">{f.desc}</p>
        </div>
      ))}
    </div>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-3">
      {items.map((b, i) => (
        <li key={i} className="flex items-start gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 text-[14.5px] font-medium text-slate-700 shadow-sm">
          <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Check size={14} strokeWidth={3} /></span>
          {b}
        </li>
      ))}
    </ul>
  );
}

export function Faq({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <div className="grid gap-3">
      {faqs.map((f, i) => (
        <details key={i} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm open:shadow-md">
          <summary className="cursor-pointer list-none text-[15.5px] font-extrabold text-slate-900 [&::-webkit-details-marker]:hidden">
            <span className="flex items-center justify-between gap-4">{f.q}<span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-700 transition group-open:rotate-45">+</span></span>
          </summary>
          <p className="mt-3 text-[14.5px] leading-relaxed text-slate-600">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function FinalCta({
  title = "هل أنت مستعد للارتقاء بعيادتك؟",
  sub = "انضم إلى أكثر من ١,٢٠٠ عيادة مصرية تعمل على كلينيك برو. تجربة مجانية ١٤ يومًا بدون بطاقة بنكية.",
}: { title?: string; sub?: string }) {
  return (
    <section className="container-x pb-20">
      <div className="relative overflow-hidden rounded-[2rem] bg-[#0b1b33] p-10 text-center text-white lg:p-16">
        <div className="absolute inset-0" style={{ background: "radial-gradient(520px 260px at 20% 10%, rgba(47,107,255,.5), transparent), radial-gradient(520px 260px at 85% 90%, rgba(20,184,166,.4), transparent), radial-gradient(400px 200px at 60% 0%, rgba(124,58,237,.35), transparent)" }} />
        <div className="relative">
          <Eyebrow tone="blue">🚀 ابدأ اليوم</Eyebrow>
          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-black leading-tight lg:text-5xl">{title}</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/70">{sub}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="rounded-2xl bg-white px-8 py-3.5 font-extrabold text-slate-900 shadow-xl transition hover:bg-blue-50">ابدأ التجربة المجانية</Link>
            <Link href="/book-demo" className="rounded-2xl border border-white/25 bg-white/10 px-8 py-3.5 font-extrabold backdrop-blur transition hover:bg-white/20">احجز عرضًا توضيحيًا</Link>
          </div>
          <p className="mt-5 text-xs text-white/50">بدون بطاقة بنكية · تهيئة كاملة بالعربية · إلغاء في أي وقت</p>
        </div>
      </div>
    </section>
  );
}

export function Testimonials({ items }: { items: { name: string; role?: string; clinic?: string; quote: string }[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {items.map((t, i) => (
        <figure key={i} className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm card-hover">
          <div className="flex gap-1 text-amber-400">{[1, 2, 3, 4, 5].map((s) => <Star key={s} size={15} fill="currentColor" />)}</div>
          <Quote className="mt-3 text-blue-200" size={28} />
          <blockquote className="mt-2 flex-1 text-[14.5px] leading-relaxed text-slate-700">«{t.quote}»</blockquote>
          <figcaption className="mt-5 flex items-center gap-3 border-t pt-4">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-teal-400 font-black text-white">{t.name[0]}</span>
            <span><span className="block text-sm font-extrabold">{t.name}</span><span className="block text-xs text-slate-500">{t.role}{t.clinic ? ` · ${t.clinic}` : ""}</span></span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export function DashboardMock({ title = "مركز قيادة كلينيك برو" }: { title?: string }) {
  const bars = [42, 68, 50, 80, 62, 92, 74, 88, 58, 96, 70, 84];
  return (
    <div className="overflow-hidden rounded-[1.6rem] border border-slate-200 bg-white shadow-2xl shadow-blue-900/15">
      <div className="flex items-center gap-2 border-b bg-slate-50/80 px-5 py-3.5">
        <span className="h-3 w-3 rounded-full bg-rose-400" /><span className="h-3 w-3 rounded-full bg-amber-400" /><span className="h-3 w-3 rounded-full bg-emerald-400" />
        <span className="ms-3 rounded-full bg-white px-4 py-1 text-xs font-bold text-slate-500 shadow-sm">{title}</span>
        <span className="ms-auto hidden rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-extrabold text-emerald-700 sm:block">● مباشر</span>
      </div>
      <div className="grid gap-4 p-5 lg:grid-cols-[1fr_1.4fr]">
        <div className="grid grid-cols-2 gap-3">
          {[["كشوفات اليوم", "٤٨", "+١٢٪"], ["إيرادات اليوم", "١٨,٤٠٠ ج.م", "+٨٪"], ["في الانتظار الآن", "٦", "مباشر"], ["رضا المرضى", "٤.٩ ★", "+٠.٢"]].map(([l, v, d], i: number) => (
            <div key={i} className="rounded-2xl border bg-gradient-to-br from-slate-50 to-white p-4">
              <p className="text-[11px] font-bold text-slate-500">{l}</p>
              <p className="mt-1 text-xl font-black">{v}</p>
              <p className="mt-1 inline rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-extrabold text-emerald-700">{d}</p>
            </div>
          ))}
          <div className="col-span-2 rounded-2xl border p-4">
            <p className="text-[11px] font-bold text-slate-500">المواعيد القادمة</p>
            {[["١٠:٣٠ — مريم أحمد · د. سلمى", "مؤكد"], ["١٠:٥٠ — عمر خالد · د. كريم", "حضر"], ["١١:١٠ — هدى سالم · د. نور", "انتظار"]].map(([t2, s2], j) => (
              <div key={j} className="mt-2 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold">
                <span>{t2}</span><span className="rounded-full bg-blue-100 px-2 py-0.5 text-blue-700">{s2}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border bg-gradient-to-b from-blue-50/60 to-white p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-extrabold">الإيرادات مقابل المصروفات</p>
            <span className="flex gap-2 text-[11px] font-bold text-slate-500"><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-blue-600" /> الإيرادات</span><span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-rose-400" /> المصروفات</span></span>
          </div>
          <div className="mt-4 flex h-40 items-end gap-1.5">
            {bars.map((h, i) => (
              <div key={i} className="flex flex-1 flex-col justify-end gap-1">
                <div className="rounded-t-lg bg-gradient-to-t from-blue-700 to-cyan-400" style={{ height: h }} />
                <div className="rounded-t bg-rose-200" style={{ height: Math.max(10, h * 0.4) }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] font-bold text-slate-400"><span>يناير</span><span>مارس</span><span>مايو</span><span>يوليو</span><span>سبتمبر</span><span>ديسمبر</span></div>
        </div>
      </div>
    </div>
  );
}
