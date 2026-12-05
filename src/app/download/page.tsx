import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";

export const metadata = { title: "تنزيل تطبيقات كلينيك برو للطبيب والمريض" };

export default function Download() {
  return (
    <div>
      <SiteHeader />
      <section className="bg-[#0b1b33] py-16 text-white">
        <div className="container-x text-center">
          <Eyebrow tone="teal">تطبيقات الهاتف · أندرويد وآيفون · عربي بالكامل</Eyebrow>
          <h1 className="mx-auto mt-4 max-w-2xl text-4xl font-black lg:text-6xl">
            تطبيقان. <span className="text-teal-300">لعيادة متصلة دائمًا.</span>
          </h1>
          <div className="mx-auto mt-8 grid max-w-3xl gap-4 text-right sm:grid-cols-2">
            {[
              ["تطبيق كلينيك برو للطبيب", "الجدول اليومي، الكشوفات، الوصفات الإلكترونية، التحاليل والتنبيهات الفورية بنفس صلاحيات الويب.", "/download/doctor", "from-blue-600 to-cyan-500"],
              ["تطبيق كلينيك برو للمريض", "حجز المواعيد، السجلات، الوصفات، النتائج المعتمدة والمدفوعات مؤمّن برمز التحقق.", "/download/patient", "from-teal-500 to-emerald-500"],
            ].map(([t, d, h, g]: any) => (
              <div key={t} className="rounded-[1.6rem] border border-white/15 bg-white/10 p-7 backdrop-blur">
                <div className={`h-2 w-16 rounded-full bg-gradient-to-r ${g}`} />
                <p className="mt-3 text-xl font-black">{t}</p>
                <p className="mt-1 text-sm text-white/70">{d}</p>
                <Link href={h} className="mt-4 inline-block rounded-2xl bg-white px-5 py-2.5 text-sm font-extrabold text-slate-900">
                  استعراض التطبيق ←
                </Link>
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
