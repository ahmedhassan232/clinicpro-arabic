import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";

export const metadata = { title: "مركز المساعدة — كلينيك برو" };

const GROUPS = [
  { title: "البدء السريع", items: ["إنشاء المؤسسة", "إضافة الفروع وساعات العمل", "دعوة الأطباء والموظفين", "استيراد بيانات المرضى"] },
  { title: "المواعيد", items: ["تحديد الإتاحة والاستراحات", "الحجز والتأكيد والاستقبال", "قائمة الانتظار", "الحجز الإلكتروني"] },
  { title: "الطبي", items: ["قوالب الكشوفات", "ترميز التشخيصات", "الوصفات الطبية", "التحاليل والأشعة"] },
  { title: "الحسابات", items: ["الفواتير والتحصيل الجزئي", "الشفتات والإغلاق اليومي", "المصروفات", "مطالبات التأمين"] },
  { title: "البوابة والتطبيقات", items: ["تسجيل المريض", "قواعد الحجز", "تطبيق الطبيب", "الإشعارات"] },
  { title: "الإدارة والاشتراك", items: ["الخطط والترقية", "قسائم الخصم", "سجل العمليات", "التصدير والنسخ الاحتياطي"] },
];

export default function Help() {
  return (
    <div><SiteHeader />
      <section className="bg-gradient-to-br from-blue-700 via-blue-600 to-teal-500 py-14 text-center text-white"><div className="container-x">
        <Eyebrow tone="teal">أدلة وشروحات عربية</Eyebrow>
        <h1 className="mx-auto mt-4 max-w-2xl text-4xl font-black lg:text-5xl">كيف يمكننا مساعدتك؟</h1>
        <div className="mx-auto mt-6 max-w-xl rounded-2xl bg-white p-2 shadow-xl"><input placeholder="ابحث في الأدلة… مثل قائمة الانتظار والإغلاق اليومي والاستيراد" className="w-full rounded-xl px-4 py-3 text-sm text-slate-900 outline-none" /></div>
      </div></section>
      <section className="container-x grid gap-4 py-14 md:grid-cols-2 lg:grid-cols-3">
        {GROUPS.map((g) => (
          <div key={g.title} className="rounded-3xl border bg-white p-6 shadow-sm card-hover">
            <p className="font-black">{g.title}</p>
            <ul className="mt-3 grid gap-2">{g.items.map((it) => <li key={it}><Link href="/support" className="block rounded-xl bg-slate-50 px-3 py-2.5 text-sm font-semibold hover:bg-blue-50 hover:text-blue-700">{it} →</Link></li>)}</ul>
          </div>
        ))}
      </section>
      <FinalCta /><SiteFooter /></div>
  );
}
