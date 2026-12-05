import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow } from "@/components/landing";

export const metadata = { title: "سياسة الخصوصية — كلينيك برو" };

export default function Privacy() {
  return (
    <div>
      <SiteHeader />
      <section className="hero-glow py-14">
        <div className="container-x max-w-3xl">
          <Eyebrow>آخر تحديث · يناير ٢٠٢٦</Eyebrow>
          <h1 className="mt-4 text-4xl font-black lg:text-5xl">
            خصوصية تحترم <span className="text-gradient">ثقة المريض.</span>
          </h1>
          <div className="mt-8 rounded-[1.6rem] border bg-white p-8 shadow-sm">
            {[
              ["١. البيانات التي نعالجها", "بيانات الحساب، وعمليات العيادة، وسجلات المرضى بصفتنا معالجًا تقنيًا لعيادتك، وبيانات الفواتير ورسائل الدعم. لا نبيع البيانات مطلقًا."],
              ["٢. الأدوار والمسؤوليات", "عيادتك هي المتحكم في بيانات المرضى، وتعمل كلينيك برو كمعالج تقني وفق تعليماتك والقوانين المعمول بها في مصر."],
              ["٣. العزل التام", "وصول مقيد بنطاق المؤسسة من العضويات الموثقة؛ لا توجد أي رؤية متقاطعة بين المؤسسات، مع سجلات تدقيق للإجراءات الحساسة."],
              ["٤. الاحتفاظ والحقوق", "الاحتفاظ بالبيانات طوال فترة الاشتراك، مع إتاحة التصدير والتصحيح والحذف لمالكي المؤسسات."],
              ["٥. الأمان", "اتصال مشفر، بيانات اعتماد محمية، صلاحيات دقيقة، وحدود للطلبات. لا تُخزن أرقام البطاقات البنكية."],
              ["٦. التواصل", "لطلبات الخصوصية والبيانات تواصل معنا عبر البريد الإلكتروني المخصص، ويتم الرد خلال ٧٢ ساعة."],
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
