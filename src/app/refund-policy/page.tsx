import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";

export const metadata = { title: "سياسة الاسترداد — كلينيك برو" };

export default function Refund() {
  return (
    <div>
      <SiteHeader />
      <section className="hero-glow py-14">
        <div className="container-x max-w-3xl">
          <Eyebrow tone="emerald">سياسة استرداد واضحة وشفافة</Eyebrow>
          <h1 className="mt-4 text-4xl font-black">
            إن لم نحقق القيمة لعيادتك، <span className="text-gradient">نرد لك المبلغ.</span>
          </h1>
          <div className="mt-8 grid gap-3">
            {[
              ["تجربة مجانية ١٤ يومًا", "كاملة المزايا وبدون بطاقة بنكية — لا توجد أي التزامات مالية قبل الاشتراك."],
              ["الخطط الشهرية", "إلغاء في أي وقت، واسترداد الأشهر الكاملة غير المستخدمة خلال ٧ أيام من التجديد."],
              ["الخطط السنوية", "استرداد نسبي خلال أول ٦٠ يومًا مع المساعدة في تصدير بياناتك."],
              ["الإضافات والرسائل", "استرداد رصيد الرسائل غير المستخدم خلال ٣٠ يومًا."],
              ["كيفية الطلب", "تواصل معنا عبر صفحة الدعم وسيتم رد المبلغ خلال ٥ إلى ١٠ أيام عمل بنفس وسيلة الدفع."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-3xl border bg-white p-6 shadow-sm">
                <p className="font-black">{t}</p>
                <p className="mt-1 text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <FinalCta />
      <SiteFooter />
    </div>
  );
}
