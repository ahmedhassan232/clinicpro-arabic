import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, CheckList, FinalCta } from "@/components/landing";

export const metadata = { title: "تطبيق كلينيك برو للطبيب" };

export default function DocApp() {
  return (
    <div>
      <SiteHeader />
      <section className="bg-gradient-to-br from-blue-800 via-blue-700 to-cyan-600 py-14 text-white">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <div>
            <Eyebrow tone="teal">للأطباء · آمن وسريع وبالعربية</Eyebrow>
            <h1 className="mt-4 text-4xl font-black lg:text-5xl">جدولك ومرضاك وصفاتك — في جيبك دائمًا.</h1>
            <div className="mt-6">
              <CheckList
                items={[
                  "جدول اليوم والتقويم مع حالة كل موعد لحظيًا",
                  "ملف المريض الشامل والتاريخ المرضي في شاشة واحدة",
                  "توثيق الكشف والملاحظات السريرية والوصفة الإلكترونية",
                  "طلبات التحاليل والأشعة وتنبيهات صدور النتائج",
                  "إشعارات فورية للحجوزات الجديدة والنتائج والمتابعات",
                ]}
              />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="rounded-2xl bg-white px-6 py-3 font-extrabold text-slate-900">متجر آبل (قريبًا)</span>
              <span className="rounded-2xl border border-white/30 bg-white/10 px-6 py-3 font-extrabold">متجر جوجل بلاي (قريبًا)</span>
            </div>
            <p className="mt-3 text-xs text-white/70">متصل مباشرة بنفس خادم كلينيك برو وصلاحيات الحساب وتخزين الجلسات الآمن.</p>
          </div>
          <div className="mx-auto w-full max-w-[300px] rounded-[2rem] border-[10px] border-slate-900 bg-white p-5 text-slate-900 shadow-2xl">
            <p className="text-xs font-extrabold text-slate-400">اليوم · ١٢ زيارة</p>
            {[
              ["١٠:٣٠ مريم أحمد", "متابعة · مؤكد"],
              ["١٠:٥٠ عمر خالد", "كشف جديد · حضر"],
              ["١١:١٠ هدى سالم", "جلدية · في الانتظار"],
            ].map(([t, d]) => (
              <div key={t} className="mt-2 rounded-2xl bg-slate-100 p-3">
                <p className="text-sm font-extrabold">{t}</p>
                <p className="text-xs text-slate-500">{d}</p>
              </div>
            ))}
            <div className="mt-3 rounded-2xl bg-blue-600 p-3 text-center text-sm font-extrabold text-white">+ كشف جديد</div>
          </div>
        </div>
      </section>
      <FinalCta />
      <SiteFooter />
    </div>
  );
}
