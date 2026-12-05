"use client";
import { useState } from "react";
import { SiteHeader } from "@/components/site";
export default function RegPatient() {
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget).entries());
    const r = await fetch("/api/v1/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, kind: "patient" }) });
    const j = await r.json();
    if (j.ok) window.location.href = "/portal/dashboard"; else setMsg(j.error || "تعذر إنشاء الحساب");
  }
  return (
    <div><SiteHeader />
      <section className="hero-glow py-12"><div className="container-x max-w-xl">
        <h1 className="text-3xl font-black">انضم بوصفك <span className="text-gradient">مريضًا.</span></h1>
        <form onSubmit={submit} className="mt-6 rounded-[1.6rem] border bg-white p-7 shadow-xl">
          <div className="grid gap-3">
            <input name="fullName" required placeholder="الاسم بالكامل *" className="rounded-2xl border px-4 py-3 text-sm" />
            <div className="grid gap-3 sm:grid-cols-2"><input name="email" type="email" required placeholder="البريد الإلكتروني *" className="rounded-2xl border px-4 py-3 text-sm" /><input name="phone" required placeholder="رقم الهاتف *" className="rounded-2xl border px-4 py-3 text-sm" /></div>
            <input name="password" type="password" required placeholder="كلمة المرور *" className="rounded-2xl border px-4 py-3 text-sm" />
            {msg && <p className="rounded-xl bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700">{msg}</p>}
            <button className="rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-500 py-3.5 font-extrabold text-white">إنشاء حساب المريض ←</button>
          </div>
        </form>
      </div></section>
    </div>
  );
}
