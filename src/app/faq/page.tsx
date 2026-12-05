import { SiteHeader, SiteFooter } from "@/components/site";
import { Eyebrow, Faq, FinalCta } from "@/components/landing";
import { FAQS } from "@/lib/content";

export const metadata = { title: "الأسئلة الشائعة — كلينيك برو" };

export default function FaqPage() {
  return (
    <div><SiteHeader />
      <section className="hero-glow py-14 text-center"><div className="container-x">
        <Eyebrow>إجابات واضحة للعائلات والعيادات</Eyebrow>
        <h1 className="mx-auto mt-4 max-w-2xl text-4xl font-black lg:text-6xl">كل ما تسأل عنه <span className="text-gradient">العيادات.</span></h1>
        <div className="mx-auto mt-6 max-w-xl rounded-2xl border bg-white p-2 shadow-sm"><input placeholder="ابحث في الأسئلة… مثال: الأسعار والتجربة والاشتراك" className="w-full rounded-xl px-4 py-2.5 text-sm outline-none" /></div>
      </div></section>
      <section className="container-x grid max-w-4xl gap-3 pb-14"><Faq faqs={FAQS} /></section>
      <FinalCta /><SiteFooter /></div>
  );
}
