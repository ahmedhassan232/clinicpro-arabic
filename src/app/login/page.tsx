"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SiteHeader } from "@/components/site";
import { Eyebrow } from "@/components/landing";

function LoginForm() {
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const nextParam = searchParams.get("next") || "";

  const [msg, setMsg] = useState(
    reason === "expired"
      ? "انتهت صلاحية جلستك. يُرجى تسجيل الدخول مرة أخرى."
      : "",
  );
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setMsg("");

    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") || "").trim().toLowerCase();
    const password = String(fd.get("password") || "");

    try {
      const r = await fetch("/api/v1/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          ...(nextParam ? { next: nextParam } : {}),
        }),
      });

      let j: { ok?: boolean; redirect?: string; error?: string } = {};
      try {
        j = await r.json();
      } catch {
        setMsg("استجابة غير متوقعة من الخادم. يُرجى المحاولة مرة أخرى.");
        setLoading(false);
        return;
      }

      if (r.ok && j.ok) {
        window.location.assign(j.redirect || "/app/dashboard");
        return;
      }

      if (r.status === 401) {
        setMsg(j.error || "البريد الإلكتروني أو كلمة المرور غير صحيحة.");
      } else if (r.status === 403) {
        setMsg(j.error || "هذا الحساب غير نشط أو غير مصرح له بالدخول.");
      } else if (r.status === 429) {
        setMsg(j.error || "تم تجاوز عدد محاولات الدخول المسموح بها. يُرجى الانتظار والمحاولة لاحقًا.");
      } else if (r.status >= 500) {
        setMsg("حدث خطأ داخلي في الخادم. يُرجى المحاولة مرة أخرى بعد قليل.");
      } else {
        setMsg(j.error || "تعذر تسجيل الدخول. يُرجى التحقق من البيانات المدخلة.");
      }
    } catch {
      setMsg("تعذر الاتصال بالخادم. يُرجى التحقق من اتصال الإنترنت.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-[1.8rem] border bg-white p-8 shadow-xl">
      <h2 className="text-xl font-black">تسجيل الدخول</h2>
      <div className="mt-5 grid gap-3">
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="البريد الإلكتروني"
          className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="كلمة المرور"
          className="rounded-2xl border px-4 py-3 text-sm outline-none focus:border-blue-500"
        />
        {msg && (
          <p role="alert" className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700">
            {msg}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="rounded-2xl bg-gradient-to-r from-blue-700 to-teal-500 py-3.5 font-extrabold text-white shadow-lg disabled:opacity-60"
        >
          {loading ? "جاري تسجيل الدخول…" : "تسجيل الدخول ←"}
        </button>
        <div className="flex justify-between text-sm font-bold text-blue-700">
          <Link href="/forgot-password">نسيت كلمة المرور؟</Link>
          <Link href="/register">إنشاء حساب جديد</Link>
        </div>
      </div>
    </form>
  );
}

export default function Login() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <section className="hero-glow py-12">
        <div className="container-x grid max-w-5xl gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-[1.8rem] bg-[#0b1b33] p-8 text-white">
            <Eyebrow tone="teal">مرحبًا بعودتك</Eyebrow>
            <h1 className="mt-4 text-3xl font-black lg:text-4xl">عيادتك بانتظارك في كلينيك برو.</h1>
            <p className="mt-3 text-white/70">
              تسجيل دخول موحد لإدارة العيادة وبوابة المريض وتطبيقات الهاتف مع توجيه تلقائي حسب صلاحية الحساب.
            </p>
            <div className="mt-6 grid gap-2 text-sm">
              {[
                ["مدير المنصة", "مركز قيادة المنصة وإدارة الاشتراكات"],
                ["الطبيب وفريق العيادة", "لوحة تحكم العيادة والمواعيد والملفات"],
                ["المريض", "بوابة المريض والمواعيد والوصفات"],
              ].map(([role, dest]) => (
                <p key={role} className="rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold">
                  <span className="font-bold text-teal-300">{role}</span>{" "}
                  <span className="text-white/70">← {dest}</span>
                </p>
              ))}
            </div>
          </div>
          <Suspense fallback={<div className="rounded-[1.8rem] border bg-white p-8 shadow-xl" />}>
            <LoginForm />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
