import { SiteHeader } from "@/components/site";
export const metadata = { title: "رمز التحقق — كلينيك برو" };
export default function Otp() {
  return (
    <div><SiteHeader />
      <section className="hero-glow py-14"><div className="container-x max-w-md text-center">
        <h1 className="text-3xl font-black">أدخل <span className="text-gradient">رمز التحقق المكوّن من 6 أرقام</span></h1>
        <p className="mt-2 text-sm text-slate-500">أُرسل عبر الرسائل والبريد الإلكتروني.</p>
        <div className="mt-6 rounded-[1.6rem] border bg-white p-7 shadow-xl">
          <div className="flex justify-center gap-2">{[1, 2, 3, 4, 5, 6].map((i) => <input key={i} maxLength={1} className="h-12 w-11 rounded-2xl border text-center text-lg font-black outline-none focus:border-blue-500" />)}</div>
          <button className="mt-5 w-full rounded-2xl bg-gradient-to-r from-blue-700 to-teal-500 py-3.5 font-extrabold text-white">تحقق ←</button>
          <p className="mt-3 text-xs text-slate-500">لم يصلك الرمز؟ أعد الإرسال خلال قليل</p>
        </div>
      </div></section>
    </div>
  );
}
