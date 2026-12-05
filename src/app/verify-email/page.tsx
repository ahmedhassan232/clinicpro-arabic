import Link from "next/link";
import { SiteHeader } from "@/components/site";
export const metadata = { title: "تأكيد البريد الإلكتروني — كلينيك برو" };
export default function VEmail() {
  return (
    <div><SiteHeader />
      <section className="hero-glow py-16 text-center"><div className="container-x max-w-md">
        <p className="text-5xl">✉️</p><h1 className="mt-4 text-3xl font-black">تحقق من بريدك الوارد</h1>
        <p className="mt-2 text-slate-600">أرسلنا رابط تأكيد. افتحه لتفعيل حسابك، ثم تابع إعداد العيادة.</p>
        <div className="mt-6 flex gap-2"><Link href="/verify-otp" className="flex-1 rounded-2xl bg-slate-900 py-3 font-extrabold text-white">إدخال رمز التحقق بدلًا منه</Link><Link href="/onboarding" className="flex-1 rounded-2xl border bg-white py-3 font-extrabold">متابعة ←</Link></div>
      </div></section>
    </div>
  );
}
