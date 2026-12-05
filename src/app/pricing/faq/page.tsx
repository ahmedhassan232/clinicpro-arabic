import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, Faq, FinalCta } from "@/components/landing";
import { FAQS } from "@/lib/content";

export const metadata = { title: "أسئلة الأسعار — كلينيك برو" };

export default function PricingFaq() {
  return (
    <div>
      <SiteHeader />
      <section className="hero-glow py-14 text-center">
        <div className="container-x">
          <Eyebrow tone="emerald">الفوترة والتجربة المجانية والاسترداد</Eyebrow>
          <h1 className="mx-auto mt-4 max-w-2xl text-4xl font-black lg:text-5xl">
            أسئلة الأسعار، <span className="text-gradient">بإجابات واضحة وصريحة.</span>
          </h1>
        </div>
      </section>
      <section className="container-x grid max-w-4xl gap-3 pb-14">
        <Faq
          faqs={[
            ...FAQS,
            { q: "ما المقصود بمقعد الطبيب؟", a: "أي حساب طبيب لديه صلاحية دخول وجدول مواعيد. يمكن ضبط أعداد الأطباء والفروع لكل خطة." },
            { q: "هل يمكنني التبديل بين الاشتراك الشهري والسنوي؟", a: "نعم — الترقية من الشهري للسنوي تُحتسب تلقائيًا، والتحويل من السنوي للشهري يُطبق عند التجديد." },
            { q: "ماذا يحدث بعد انتهاء الفترة التجريبية؟", a: "اختر الخطة المناسبة للاستمرار بكل بياناتك. تتوفر مهلة ٧ أيام للمراجعة دون فقدان أي سجل." },
          ]}
        />
      </section>
      <FinalCta />
      <SiteFooter />
    </div>
  );
}
