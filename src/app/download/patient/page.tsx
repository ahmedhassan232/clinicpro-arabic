import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, CheckList, FinalCta } from "@/components/landing";

export const metadata = { title: "تطبيق كلينيك برو للمريض" };

export default function PatApp() {
  return (
    <div>
      <SiteHeader />
      <section className="bg-gradient-to-br from-teal-700 via-emerald-600 to-blue-600 py-14 text-white">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <div>
            <Eyebrow tone="teal">للمرضى · محمي برمز التحقق</Eyebrow>
            <h1 className="mt-4 text-4xl font-black lg:text-5xl">احجز في ثوانٍ. ولا تفقد وصفة طبية بعد اليوم.</h1>
            <div className="mt-6">
              <CheckList
                items={[
                  "ابحث عن العيادات والأطباء والتخصصات بسهولة",
                  "احجز أو أعد جدولة موعدك وفق سياسة العيادة",
                  "الوصفات الطبية والنتائج المعتمدة والفواتير في مكان واحد",
                  "الدفع الإلكتروني حيثما يتوفر",
                  "تذكيرات تلقائية بالمواعيد والمتابعات بالعربية",
                ]}
              />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="rounded-2xl bg-white px-6 py-3 font-extrabold text-slate-900">متجر آبل (قريبًا)</span>
              <span className="rounded-2xl border border-white/30 bg-white/10 px-6 py-3 font-extrabold">متجر جوجل بلاي (قريبًا)</span>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[300px] rounded-[2rem] border-[10px] border-slate-900 bg-white p-5 text-slate-900 shadow-2xl">
            <p className="text-xs font-extrabold text-slate-400">ابحث عن رعاية</p>
            <div className="mt-2 rounded-2xl bg-slate-100 p-3 text-sm font-bold">🔍 طب الأسنان · القاهرة الجديدة</div>
            {[
              ["د. سلمى · ★ ٤.٩", "اليوم ٦:٣٠م · ٤٠٠ ج.م"],
              ["د. كريم · ★ ٤.٨", "غدًا ١١:٠٠ص · ٥٠٠ ج.م"],
            ].map(([t, d]) => (
              <div key={t} className="mt-2 rounded-2xl border p-3">
                <p className="text-sm font-extrabold">{t}</p>
                <p className="text-xs text-slate-500">{d}</p>
              </div>
            ))}
            <div className="mt-3 rounded-2xl bg-emerald-600 p-3 text-center text-sm font-extrabold text-white">احجز الآن</div>
          </div>
        </div>
      </section>
      <FinalCta />
      <SiteFooter />
    </div>
  );
}
