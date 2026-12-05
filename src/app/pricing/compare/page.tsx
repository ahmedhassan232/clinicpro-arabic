import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, FinalCta } from "@/components/landing";
import { PLANS } from "@/lib/content";
import { formatArabicNumber } from "@/lib/format";
import { Check, Minus } from "lucide-react";

export const metadata = { title: "مقارنة الخطط — كلينيك برو" };

const ROWS: [string, (string | boolean)[]][] = [
  ["عدد الأطباء المشمولين", ["١", "حتى ٥", "حتى ٢٠", "غير محدود"]],
  ["الفروع", ["١", "١", "حتى ٥", "غير محدود"]],
  ["المواعيد والتذكيرات", [true, true, true, true]],
  ["السجل الطبي والوصفات الإلكترونية", [true, true, true, true]],
  ["الحجز الإلكتروني وبوابة المريض", [true, true, true, true]],
  ["المعمل والأشعة", [false, true, true, true]],
  ["المخزون والصيدلية", [false, true, true, true]],
  ["مطالبات التأمين الطبي", [false, true, true, true]],
  ["الاستشارات عن بُعد", [false, false, true, true]],
  ["تحليلات الفروع المتعددة", [false, false, true, true]],
  ["ربط الأنظمة البرمجي", [false, false, true, true]],
  ["تسجيل الدخول الموحد وسجل التدقيق", [false, false, false, true]],
  ["الدعم الفني", ["بريد إلكتروني", "أولوية", "مدير نجاح مخصص", "اتفاقية خدمة ٩٩.٩٪"]],
];

export default function Compare() {
  return (
    <div>
      <SiteHeader />
      <section className="hero-glow py-14 text-center">
        <div className="container-x">
          <Eyebrow>مقارنة جنبًا إلى جنب</Eyebrow>
          <h1 className="mx-auto mt-4 max-w-2xl text-4xl font-black lg:text-5xl">
            قارن بين جميع الخطط. <span className="text-gradient">واختر بثقة.</span>
          </h1>
          <div className="mt-4 flex justify-center gap-2 text-sm font-bold">
            <Link href="/pricing" className="rounded-full border bg-white px-5 py-2.5">الأسعار ←</Link>
            <Link href="/pricing/faq" className="rounded-full border bg-white px-5 py-2.5">أسئلة الأسعار ←</Link>
          </div>
        </div>
      </section>
      <section className="container-x overflow-x-auto pb-14">
        <div className="min-w-[760px] overflow-hidden rounded-[1.6rem] border bg-white shadow-lg">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50">
                <th className="p-5 text-right">الميزة</th>
                {PLANS.map((p) => (
                  <th key={p.slug} className="p-5 text-center">
                    <span className="block font-black">{p.name}</span>
                    <span className="text-xs font-bold text-slate-500">
                      {p.monthly === 0 ? "حسب الطلب" : `${formatArabicNumber(p.monthly)} ج.م / شهريًا`}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, vals]) => (
                <tr key={label} className="border-t">
                  <td className="p-4 font-bold">{label}</td>
                  {vals.map((v, i) => (
                    <td key={i} className="p-4 text-center">
                      {v === true ? (
                        <Check className="mx-auto text-emerald-600" size={18} strokeWidth={3} />
                      ) : v === false ? (
                        <Minus className="mx-auto text-slate-300" size={18} />
                      ) : (
                        <span className="font-semibold">{v}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="grid grid-cols-4 gap-3 border-t bg-slate-50/60 p-5">
            {PLANS.map((p) => (
              <Link key={p.slug} href="/register" className="rounded-2xl bg-slate-900 py-2.5 text-center text-sm font-extrabold text-white hover:bg-blue-700">
                {p.cta}
              </Link>
            ))}
          </div>
        </div>
      </section>
      <FinalCta />
      <SiteFooter />
    </div>
  );
}
