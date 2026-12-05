import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";
import { Mail, Phone, MapPin, Clock } from "lucide-react";

export const metadata = { title: "اتصل بنا — كلينيك برو" };

export default function Contact() {
  return (
    <div>
      <SiteHeader />
      <section className="hero-glow py-14">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <Eyebrow>نرد خلال يوم عمل واحد</Eyebrow>
            <h1 className="mt-4 text-4xl font-black lg:text-5xl">
              تحدث مع فريق <span className="text-gradient">يفهم إدارة العيادات.</span>
            </h1>
            <p className="mt-3 text-slate-600">المبيعات، التهيئة، أو الدعم الفني — نموذج واحد يصل مباشرة للفريق المختص في القاهرة.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                [Mail, "hello@clinicpro.eg", "راسلنا عبر البريد"],
                [Phone, "+20 2 2735 0000", "اتصل بنا"],
                [MapPin, "القاهرة الجديدة، مصر", "مقرنا"],
                [Clock, "الأحد–الخميس، ٩ ص – ٦ م", "ساعات العمل"],
              ].map(([Icon, v, l]: any, i: number) => (
                <div key={i} className="flex items-center gap-3 rounded-2xl border bg-white p-4 shadow-sm">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-50 text-blue-700"><Icon size={20} /></span>
                  <span>
                    <span className="block text-xs font-bold text-slate-500">{l}</span>
                    <span className="block text-sm font-extrabold" dir="ltr">{v}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
          <form action="/api/v1/contact" method="post" className="rounded-[1.6rem] border bg-white p-7 shadow-xl">
            <h2 className="text-xl font-black">أرسل رسالة</h2>
            <div className="mt-5 grid gap-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input name="name" required placeholder="الاسم بالكامل *" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                <input name="phone" placeholder="رقم الهاتف" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500" />
              </div>
              <input name="email" type="email" required placeholder="البريد الإلكتروني *" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500" />
              <input name="subject" placeholder="الموضوع (مبيعات، دعم فني، شراكات…)" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500" />
              <textarea name="message" required rows={5} placeholder="كيف يمكننا مساعدتك؟ *" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500" />
              <button className="rounded-2xl bg-gradient-to-r from-blue-700 to-teal-500 py-3.5 font-extrabold text-white shadow-lg">إرسال الرسالة ←</button>
              <p className="text-center text-xs text-slate-500">تصل رسالتك مباشرة إلى صندوق إدارة المنصة.</p>
            </div>
          </form>
        </div>
      </section>
      <FinalCta />
      <SiteFooter />
    </div>
  );
}
