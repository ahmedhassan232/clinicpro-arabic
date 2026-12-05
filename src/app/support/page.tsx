import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";
import { Headset, MessageCircle, BookOpen, Zap } from "lucide-react";

export const metadata = { title: "الدعم الفني — كلينيك برو" };

export default function Support() {
  return (
    <div>
      <SiteHeader />
      <section className="hero-glow py-14">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <Eyebrow>الأحد–الخميس · ٩ صباحًا – ٦ مساءً بتوقيت القاهرة</Eyebrow>
            <h1 className="mt-4 text-4xl font-black lg:text-5xl">
              دعم فني <span className="text-gradient">يرد عليك فورًا.</span>
            </h1>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                [Headset, "دردشة وهاتف مباشر", "متوسط الرد الأول: ٤ دقائق خلال ساعات العمل."],
                [MessageCircle, "رعاية عبر واتساب", "مساعدة فورية بالعربية لفرق الاستقبال والأطباء."],
                [BookOpen, "أكاديمية كلينيك برو", "شروحات مصورة لكل دور داخل العيادة."],
                [Zap, "أولوية الاستجابة", "الباقة الاحترافية فأعلى تحصل على أولوية في التذاكر."],
              ].map(([Icon, t, d]: any, i: number) => (
                <div key={i} className="rounded-3xl border bg-white p-5 shadow-sm">
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-blue-50 text-blue-700"><Icon size={20} /></span>
                  <p className="mt-2 font-extrabold">{t}</p>
                  <p className="text-sm text-slate-600">{d}</p>
                </div>
              ))}
            </div>
          </div>
          <form action="/api/v1/support" method="post" className="rounded-[1.6rem] border bg-white p-7 shadow-xl">
            <h2 className="text-xl font-black">فتح تذكرة دعم</h2>
            <div className="mt-4 grid gap-3">
              <input name="subject" required placeholder="موضوع التذكرة *" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500" />
              <div className="grid grid-cols-2 gap-3">
                <input name="email" placeholder="البريد الإلكتروني" className="rounded-2xl border px-4 py-3 text-sm" />
                <select name="priority" className="rounded-2xl border px-4 py-3 text-sm">
                  <option value="normal">عادية</option>
                  <option value="high">مرتفعة</option>
                  <option value="urgent">عاجلة</option>
                </select>
              </div>
              <textarea name="message" required rows={4} placeholder="اشرح المشكلة بالتفصيل *" className="rounded-2xl border px-4 py-3 text-sm" />
              <button className="rounded-2xl bg-slate-900 py-3.5 font-extrabold text-white">إرسال التذكرة ←</button>
            </div>
          </form>
        </div>
      </section>
      <FinalCta />
      <SiteFooter />
    </div>
  );
}
