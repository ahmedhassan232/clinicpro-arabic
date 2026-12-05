import Link from "next/link";
import { SiteHeader } from "@/components/site";
export const metadata = { title: "تأكيد الهاتف — كلينيك برو" };
export default function VPhone() {
  return (
    <div><SiteHeader />
      <section className="hero-glow py-16 text-center"><div className="container-x max-w-md">
        <p className="text-5xl">📱</p><h1 className="mt-4 text-3xl font-black">تأكيد رقم الهاتف</h1>
        <p className="mt-2 text-slate-600">رمز التحقق يحمي الحجوزات والمدفوعات والسجلات. أدخل الرمز المرسل عبر الرسائل القصيرة.</p>
        <Link href="/verify-otp" className="mt-6 block rounded-2xl bg-slate-900 py-3.5 font-extrabold text-white">إدخال رمز التحقق ←</Link>
      </div></section>
    </div>
  );
}
