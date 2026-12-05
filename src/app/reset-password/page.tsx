"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SiteHeader } from "@/components/site";

function ResetForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setMsg("");
    setIsError(false);

    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password") || "");
    const confirm = String(fd.get("confirm") || "");

    if (!token) {
      setIsError(true);
      setMsg("رمز إعادة التعيين مفقود. يُرجى استخدام الرابط المرسل إلى بريدك الإلكتروني.");
      return;
    }
    if (password.length < 8) {
      setIsError(true);
      setMsg("يجب أن تتكون كلمة المرور من ٨ أحرف على الأقل.");
      return;
    }
    if (password !== confirm) {
      setIsError(true);
      setMsg("كلمتا المرور غير متطابقتين.");
      return;
    }

    setLoading(true);
    try {
      const r = await fetch("/api/v1/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) {
        setMsg(j.message || "تم تحديث كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول.");
      } else {
        setIsError(true);
        setMsg(j.error || "تعذر إعادة تعيين كلمة المرور.");
      }
    } catch {
      setIsError(true);
      setMsg("تعذر الاتصال بالخادم. يُرجى التحقق من اتصال الإنترنت.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 rounded-[1.6rem] border bg-white p-7 shadow-xl">
      <input
        name="password"
        type="password"
        required
        minLength={8}
        placeholder="كلمة المرور الجديدة (٨ أحرف فأكثر)"
        className="w-full rounded-2xl border px-4 py-3 text-sm"
      />
      <input
        name="confirm"
        type="password"
        required
        minLength={8}
        placeholder="تأكيد كلمة المرور"
        className="mt-3 w-full rounded-2xl border px-4 py-3 text-sm"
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
        {loading ? "جاري التحديث…" : "تحديث كلمة المرور ←"}
      </button>
      <p className="mt-3 text-center text-xs text-slate-500">
        <Link href="/login" className="font-bold text-blue-700">العودة إلى تسجيل الدخول</Link>
      </p>
    </form>
  );
}

export default function Reset() {
  return (
    <div>
      <SiteHeader />
      <section className="hero-glow py-14">
        <div className="container-x max-w-md">
          <h1 className="text-3xl font-black">اختيار كلمة مرور جديدة</h1>
          <Suspense fallback={<div className="mt-6 rounded-[1.6rem] border bg-white p-7 shadow-xl" />}>
            <ResetForm />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
