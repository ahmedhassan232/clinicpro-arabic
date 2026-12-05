import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow } from "@/components/landing";

export const metadata = { title: "الشروط والأحكام — كلينيك برو" };

export default function Terms() {
  return (
    <div>
      <SiteHeader />
      <section className="hero-glow py-14">
        <div className="container-x max-w-3xl">
          <Eyebrow>شروط عادلة · الاختصاص القضائي القاهرة</Eyebrow>
          <h1 className="mt-4 text-4xl font-black lg:text-5xl">
            شروط الخدمة، <span className="text-gradient">بلغة واضحة ومباشرة.</span>
          </h1>
          <div className="mt-8 rounded-[1.6rem] border bg-white p-8 shadow-sm">
            {[
              ["١. الخدمة", "توفر منصة كلينيك برو نظامًا سحابيًا لإدارة العيادات يشمل المواعيد والسجل الطبي والمالية وبوابة المريض وتطبيقات الهاتف."],
              ["٢. المسؤولية الطبية", "تظل جميع التشخيصات والوصفات والقرارات الطبية مسؤولية الأطباء والممارسين المرخصين وحدهم، ولا تقدم المنصة استشارات طبية."],
              ["٣. الاشتراكات", "اشتراك شهري أو سنوي بالجنيه المصري، مع مهلة ٧ أيام، ويسري الإلغاء بنهاية الفترة الحالية."],
              ["٤. الاستخدام المقبول", "يُمنع أي استخدام غير مشروع للبيانات الصحية أو مشاركة بيانات الدخول خارج نطاق العضوية."],
              ["٥. التوافر", "نستهدف استقرارًا بنسبة ٩٩.٩٪ مع نسخ احتياطية مُدارة وإشعار مسبق بأعمال الصيانة."],
              ["٦. المسؤولية", "تُحدد المسؤولية بحد أقصى قيمة رسوم ١٢ شهرًا، دون مسؤولية عن القرارات السريرية."],
              ["٧. التواصل", "للاستفسارات القانونية يُرجى التواصل عبر صفحة اتصل بنا."],
            ].map(([t, d]) => (
              <div key={t} className="border-b py-5 last:border-0">
                <p className="font-black">{t}</p>
                <p className="mt-1.5 text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
