"use client";
import { useState } from "react";
import { SiteHeader } from "@/components/site";
import { Eyebrow } from "@/components/landing";

export default function RegClinic() {
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries());
    const r = await fetch("/api/v1/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, kind: "clinic" }) });
    const j = await r.json();
    if (j.ok) window.location.href = "/onboarding";
    else setMsg(j.error || "تعذر إنشاء الحساب");
  }
  return (
    <div><SiteHeader />
      <section className="hero-glow py-12"><div className="container-x grid max-w-5xl gap-8 lg:grid-cols-[.9fr_1.1fr]">
        <div className="rounded-[1.8rem] bg-gradient-to-br from-blue-700 to-teal-600 p-8 text-white">
          <Eyebrow tone="teal">لأصحاب العيادات</Eyebrow>
          <h1 className="mt-4 text-3xl font-black">ابدأ تشغيل عيادتك خلال دقائق.</h1>
          <ul className="mt-5 grid gap-2 text-sm font-semibold">{["إنشاء المؤسسة والفرع الأول تلقائيًا", "تجربة احترافية لمدة 14 يومًا", "إرشاد إعداد عربي", "استيراد المرضى متاح"].map((t) => <li key={t} className="rounded-xl bg-white/10 px-4 py-2.5">✓ {t}</li>)}</ul>
        </div>
        <form onSubmit={submit} className="rounded-[1.8rem] border bg-white p-8 shadow-xl">
          <h2 className="text-xl font-black">تسجيل عيادتك</h2>
          <div className="mt-4 grid gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input name="fullName" required placeholder="اسمك *" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500" />
              <input name="clinicName" required placeholder="اسم العيادة *" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input name="email" type="email" required placeholder="البريد الإلكتروني *" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500" />
              <input name="phone" required placeholder="رقم الهاتف *" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input name="password" type="password" required placeholder="كلمة المرور (8 أحرف فأكثر) *" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500" />
              <select name="city" className="rounded-2xl border px-4 py-3 text-sm"><option>القاهرة</option><option>الإسكندرية</option><option>الجيزة</option><option>المنصورة</option><option>أخرى</option></select>
            </div>
            {msg && <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700">{msg}</p>}
            <button className="rounded-2xl bg-gradient-to-r from-blue-700 to-teal-500 py-3.5 font-extrabold text-white">إنشاء العيادة ←</button>
          </div>
        </form>
      </div></section>
    </div>
  );
}
