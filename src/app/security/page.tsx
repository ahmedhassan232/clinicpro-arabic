import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";
import { ShieldCheck, Lock, KeyRound, FileCheck, BellRing, Database } from "lucide-react";

export const metadata = { title: "الأمان والخصوصية — كلينيك برو" };

export default function Security() {
  return (
    <div>
      <SiteHeader />
      <section className="bg-[#0b1b33] py-16 text-white">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <div>
            <Eyebrow tone="teal">أمان بمستوى المنشآت الصحية</Eyebrow>
            <h1 className="mt-4 text-4xl font-black lg:text-6xl">
              بيانات مرضاك، <span className="text-teal-300">محمية بأعلى المعايير.</span>
            </h1>
            <p className="mt-4 text-white/70">عزل المؤسسات، صلاحيات الأدوار، سجلات التدقيق، التشفير أثناء النقل، والتحقق من الجلسات — بنية أساسية وليست مجرد شعارات.</p>
            <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-full bg-white/10 px-3 py-1.5">🔒 تشفير كامل للاتصال</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5">🧱 عزل تام للعيادات</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5">📋 سجلات تدقيق شاملة</span>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              [ShieldCheck, "عزل المؤسسات", "استخراج نطاق المؤسسة من العضوية الموثقة على الخادم في كل استعلام."],
              [KeyRound, "صلاحيات دقيقة", "أدوار وصلاحيات منفصلة لمدير المنصة ومدير العيادة والطبيب والاستقبال والمريض."],
              [Lock, "مصادقة آمنة", "كلمات مرور مشفرة، رموز جلسات عشوائية، وإنهاء الجلسات عند الخروج أو تغيير كلمة المرور."],
              [FileCheck, "سجلات التدقيق", "توثيق غير قابل للتعديل لمن اطّلع أو عدّل أو أصدر أي إجراء."],
              [BellRing, "حماية من الإساءة", "تحديد معدل الطلبات وحماية نماذج الدخول والتسجيل والاستعادة."],
              [Database, "نسخ احتياطي", "قاعدة بيانات مُدارة مع نسخ احتياطية واسترجاع موثوق."],
            ].map(([Icon, t, d]: any, i: number) => (
              <div key={i} className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                <Icon size={22} className="text-teal-300" />
                <p className="mt-2 font-extrabold">{t}</p>
                <p className="mt-1 text-sm text-white/70">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="container-x grid gap-6 py-14 lg:grid-cols-2">
        <div className="rounded-[1.6rem] border bg-white p-7 shadow-sm">
          <h2 className="text-xl font-black">ما لا نفعله أبدًا</h2>
          <ul className="mt-4 grid gap-2 text-sm font-medium text-slate-600">
            {[
              "عدم كشف البيانات الطبية أو كلمات المرور في السجلات أو رسائل الخطأ",
              "عدم إصدار تشخيص أو وصفة طبية بشكل آلي",
              "عدم تخزين أرقام البطاقات البنكية داخل خوادمنا",
              "عدم مشاركة بيانات أي عيادة مع عيادة أخرى",
            ].map((t) => (
              <li key={t} className="rounded-xl bg-rose-50 px-4 py-2.5 font-bold text-rose-800">✕ {t}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-[1.6rem] border bg-white p-7 shadow-sm">
          <h2 className="text-xl font-black">أدوات التحكم المتاحة لك</h2>
          <ul className="mt-4 grid gap-2 text-sm text-slate-600">
            {[
              "إيقاف المستخدمين وإلغاء جلساتهم فورًا",
              "تصدير أو تصحيح أو حذف البيانات وفق الأنظمة المعمول بها",
              "تقييد البيانات على مستوى كل فرع",
              "مراجعة أمنية شاملة قبل التشغيل الفعلي",
            ].map((t) => (
              <li key={t} className="rounded-xl bg-emerald-50 px-4 py-2.5 font-bold text-emerald-800">✓ {t}</li>
            ))}
          </ul>
        </div>
      </section>
      <FinalCta title="أمان يمكنك أن تطمئن به مرضاك." />
      <SiteFooter />
    </div>
  );
}
