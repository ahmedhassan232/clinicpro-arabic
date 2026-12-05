import Link from "next/link";
import { defaultRedirectForRole } from "@/lib/auth";

export function ForbiddenView({
  role,
  homeHref: overrideHomeHref,
  title = "403 — تم رفض الوصول",
  message = "ليس لديك صلاحية لعرض هذه الصفحة.",
}: {
  role?: string;
  homeHref?: string;
  title?: string;
  message?: string;
}) {
  const homeHref = overrideHomeHref || (role ? defaultRedirectForRole(role) : "/login");

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-[1.8rem] border bg-white p-8 text-center shadow-xl">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-rose-100 text-2xl font-black text-rose-700">
          403
        </div>
        <h1 className="mt-4 text-2xl font-black text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={homeHref}
            className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-extrabold text-white"
          >
            الانتقال إلى لوحة التحكم ←
          </Link>
          <Link
            href="/"
            className="rounded-2xl border px-5 py-3 text-sm font-bold text-slate-700"
          >
            الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}
