import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow } from "@/components/landing";
import { Check, CalendarClock } from "lucide-react";

export const metadata = { title: "احجز عرضًا توضيحيًا — كلينيك برو" };

export default function Demo() {
  return (
    <div><SiteHeader />
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0b1b33] via-blue-900 to-teal-700 text-white">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="container-x relative grid gap-10 py-14 lg:grid-cols-[1fr_1fr] lg:py-20">
          <div>
            <Eyebrow tone="teal">عرض مباشر لمدة 30 دقيقة</Eyebrow>
            <h1 className="mt-4 text-4xl font-black lg:text-6xl">شاهد عيادتك تعمل على <span className="text-teal-300">كلينيك برو.</span></h1>
            <ul className="mt-6 grid gap-3">
              {["الحجز والسجل والوصفة والفاتورة في عرض واحد", "قوالب تخصص العيادة جاهزة للمشاهدة", "الأسعار وخطة الانتقال مناسبة لحجم العيادة", "بدون أي ضغط أو التزام"].map((t) => <li key={t} className="flex gap-2.5 rounded-2xl border border-white/15 bg-white/10 p-4 text-sm font-semibold backdrop-blur"><Check size={18} className="shrink-0 text-emerald-300" strokeWidth={3} />{t}</li>)}
            </ul>
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-white/15"><CalendarClock size={22} /></span>
              <p className="text-sm"><span className="font-extrabold">المواعيد القادمة:</span> اليوم 4:30 مساءً · غدًا 11:00 صباحًا · الأحد 1:00 ظهرًا بتوقيت القاهرة</p>
            </div>
          </div>
          <form action="/api/v1/demo" method="post" className="rounded-[1.8rem] bg-white p-7 text-slate-900 shadow-2xl">
            <h2 className="text-xl font-black">احجز العرض التوضيحي</h2>
            <p className="text-sm text-slate-500">يصل الطلب مباشرة إلى مدير المنصة لمتابعة العرض.</p>
            <div className="mt-5 grid gap-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input name="name" required placeholder="الاسم بالكامل *" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                <input name="phone" required placeholder="رقم الهاتف *" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500" />
              </div>
              <input name="email" type="email" required placeholder="البريد الإلكتروني *" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500" />
              <div className="grid gap-3 sm:grid-cols-2">
                <input name="clinicName" placeholder="اسم العيادة" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500" />
                <select name="specialty" className="rounded-2xl border px-4 py-3 text-sm outline-none"><option>طب الأسنان</option><option>الجلدية</option><option>الطب العام</option><option>طب الأطفال</option><option>أخرى</option></select>
              </div>
              <select name="doctorsCount" className="rounded-2xl border px-4 py-3 text-sm"><option>طبيب واحد</option><option>من 2 إلى 5 أطباء</option><option>من 6 إلى 20 طبيبًا</option><option>أكثر من 20 طبيبًا</option></select>
              <textarea name="message" rows={3} placeholder="هل توجد تفاصيل تود إخبارنا بها؟" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500" />
              <button className="rounded-2xl bg-gradient-to-r from-blue-700 to-teal-500 py-3.5 font-extrabold text-white shadow-lg">طلب عرض توضيحي ←</button>
            </div>
          </form>
        </div>
      </section>
      <SiteFooter /></div>
  );
}
