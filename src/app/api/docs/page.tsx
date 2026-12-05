import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow } from "@/components/landing";

export const metadata = { title: "توثيق واجهات الربط — كلينيك برو" };

const EPS = [
  ["POST /api/v1/auth/register", "إنشاء حساب ومؤسسة أو طبيب أو مريض وتعيين جلسة آمنة"],
  ["POST /api/v1/auth/login", "تسجيل الدخول بالبريد وكلمة المرور مع توجيه حسب الدور"],
  ["GET /api/v1/doctors?q=", "عرض والبحث في قائمة أطباء العيادة"],
  ["POST /api/v1/doctors", "إضافة طبيب جديد ضمن نطاق المؤسسة"],
  ["GET /api/v1/patients?q=", "عرض والبحث في ملفات مرضى العيادة"],
  ["POST /api/v1/patients", "إنشاء ملف مريض جديد"],
  ["GET /api/v1/appointments", "عرض المواعيد ضمن نطاق المؤسسة أو المريض"],
  ["POST /api/v1/appointments", "حجز موعد مع فحص منع التداخل على الخادم"],
  ["GET /api/v1/invoices", "عرض فواتير العيادة أو المريض"],
  ["POST /api/v1/invoices", "إصدار فاتورة جديدة"],
  ["GET /api/v1/plans", "عرض خطط الاشتراك النشطة"],
  ["POST /api/v1/contact|demo|support", "إرسال رسائل التواصل وطلبات العرض وتذاكر الدعم"],
];

export default function Docs() {
  return (
    <div>
      <SiteHeader />
      <section className="hero-glow py-14">
        <div className="container-x max-w-4xl">
          <Eyebrow>واجهات ربط موثقة ومراقبة</Eyebrow>
          <h1 className="mt-4 text-4xl font-black">واجهات برمجة كلينيك برو</h1>
          <p className="mt-2 text-slate-600">
            يُستخرج نطاق المؤسسة على الخادم من العضويات الموثقة، مع استجابات موحدة وتحقق صارم من الصلاحيات والمدخلات.
          </p>
          <div className="mt-6 grid gap-2">
            {EPS.map(([e, d]) => (
              <div key={e} className="flex flex-wrap items-center gap-3 rounded-2xl border bg-white p-4 shadow-sm">
                <code dir="ltr" className="rounded-lg bg-slate-900 px-3 py-1.5 font-mono text-xs text-emerald-300">{e}</code>
                <span className="text-sm text-slate-600">{d}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-2xl border bg-white p-5 text-sm">
            <p className="font-black">تطبيقات الهاتف</p>
            <p className="text-slate-600">تطبيقات الطبيب والمريض تستخدم نفس نقاط الاتصال والجلسات والصلاحيات الآمنة.</p>
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
