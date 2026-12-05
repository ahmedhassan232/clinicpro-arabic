"use client";
import { useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site";

export default function Forgot() {
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setMsg("");
    setIsError(false);

    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") || "").trim().toLowerCase();

    try {
      const r = await fetch("/api/v1/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) {
        setMsg(j.message || "إذا كان هناك حساب نشط لهذا البريد الإلكتروني، فقد تم إرسال رابط إعادة التعيين.");
      } else {
        setIsError(true);
        setMsg(j.error || "تعذر تنفيذ الطلب. يُرجى المحاولة مرة أخرى.");
      }
    } catch {
      setIsError(true);
      setMsg("تعذر الاتصال بالخادم. يُرجى التحقق من اتصال الإنترنت.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <SiteHeader />
      <section className="hero-glow py-14">
        <div className="container-x max-w-md">
          <h1 className="text-3xl font-black">استعادة كلمة المرور</h1>
          <form onSubmit={submit} className="mt-6 rounded-[1.6rem] border bg-white p-7 shadow-xl">
            <input
              name="email"
              type="email"
              required
              placeholder="البريد الإلكتروني للحساب"
              className="w-full rounded-2xl border px-4 py-3 text-sm"
            />
            {msg && (
              <p className={`mt-3 rounded-xl px-4 py-2.5 text-sm font-bold ${isError ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
                {msg}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="mt-3 w-full rounded-2xl bg-slate-900 py-3.5 font-extrabold text-white disabled:opacity-60"
            >
              {loading ? "جاري الإرسال…" : "إرسال رابط إعادة التعيين ←"}
            </button>
            <p className="mt-3 text-center text-xs text-slate-500">
              <Link href="/login" className="font-bold text-blue-700">العودة إلى تسجيل الدخول</Link>
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}
