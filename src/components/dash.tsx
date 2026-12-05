import Link from "next/link";
import { ReactNode } from "react";
import { arabicLabel, cn } from "@/lib/utils";

export function PageHead({ eyebrow, title, sub, actions, gradient = "from-blue-700 via-blue-600 to-teal-500" }: {
  eyebrow: string; title: string; sub?: string; actions?: ReactNode; gradient?: string;
}) {
  return (
    <div className={cn("page-head relative overflow-hidden rounded-[1.8rem] bg-gradient-to-br p-7 text-white lg:p-10", gradient)}>
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="absolute -end-10 -top-10 h-52 w-52 rounded-full bg-white/15 blur-2xl" />
      <div className="absolute -bottom-16 start-1/3 h-52 w-72 rounded-full bg-black/10 blur-2xl" />
      <div className="relative flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="inline rounded-full bg-white/15 px-3.5 py-1.5 text-[11px] font-extrabold backdrop-blur">{eyebrow}</p>
          <h1 className="mt-4 text-3xl font-black leading-tight lg:text-[2.6rem]">{title}</h1>
          {sub && <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-white/85">{sub}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function StatCard({ label, value, delta, icon, tone = "blue" }: { label: string; value: string; delta?: string; icon?: ReactNode; tone?: string }) {
  const tones: Record<string, string> = {
    blue: "from-blue-600 to-cyan-500", emerald: "from-emerald-600 to-teal-400",
    violet: "from-violet-600 to-purple-400", amber: "from-amber-500 to-orange-400",
    rose: "from-rose-600 to-orange-400", slate: "from-slate-700 to-slate-500",
  };
  return (
    <div className="stat-card rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm card-hover">
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-extrabold text-slate-500">{label}</p>
        {icon && <span className={cn("grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br text-white shadow", tones[tone] || tones.blue)}>{icon}</span>}
      </div>
      <p className="mt-2 text-[1.7rem] font-black">{value}</p>
      {delta && <p className="mt-1 inline-block rounded-full bg-emerald-50 px-2.5 py-1 text-[11.5px] font-extrabold text-emerald-700">{delta}</p>}
    </div>
  );
}

export function Panel({ title, sub, action, children, className }: { title: string; sub?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("dashboard-panel rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm", className)}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div><h3 className="text-[17px] font-extrabold">{title}</h3>{sub && <p className="mt-1 text-[13px] text-slate-500">{sub}</p>}</div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function DataTable({ cols, rows, empty = "لا توجد سجلات بعد — أضف أول سجل ليظهر هنا." }: { cols: string[]; rows: ReactNode[][]; empty?: string }) {
  if (!rows.length)
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-12 text-center">
        <p className="text-4xl">🩺</p>
        <p className="mt-3 font-extrabold text-slate-700">لا توجد بيانات حاليًا</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{empty}</p>
      </div>
    );
  return (
    <div className="overflow-x-auto rounded-2xl border">
      <table className="w-full min-w-[640px] text-right text-[13.5px]">
        <thead><tr className="bg-slate-50 text-[12px] text-slate-500">{cols.map((c) => <th key={c} className="px-4 py-3 font-extrabold">{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t hover:bg-blue-50/40">{r.map((c, j) => <td key={j} className="px-4 py-3">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

const STATUS_AR: Record<string, string> = {
  confirmed: "مؤكد",
  pending: "قيد الانتظار",
  completed: "مكتمل",
  cancelled: "ملغي",
  paid: "مدفوعة",
  unpaid: "مستحقة",
  active: "نشط",
  suspended: "موقوف",
  trial: "تجريبي",
  open: "مفتوحة",
  new: "جديد",
  super_admin: "مدير المنصة",
  org_owner: "مالك العيادة",
  clinic_admin: "مدير العيادة",
  doctor: "طبيب",
  receptionist: "استقبال",
  patient: "مريض",
  staff: "موظف",
  requested: "مطلوب",
  processing: "قيد التنفيذ",
  verified: "معتمد",
  published: "منشور",
};

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    confirmed: "bg-blue-100 text-blue-700",
    pending: "bg-amber-100 text-amber-700",
    completed: "bg-emerald-100 text-emerald-700",
    cancelled: "bg-rose-100 text-rose-700",
    paid: "bg-emerald-100 text-emerald-700",
    unpaid: "bg-amber-100 text-amber-700",
    active: "bg-emerald-100 text-emerald-700",
    suspended: "bg-rose-100 text-rose-700",
    trial: "bg-violet-100 text-violet-700",
    open: "bg-blue-100 text-blue-700",
    new: "bg-blue-100 text-blue-700",
  };
  const key = (status || "").toLowerCase();
  const label = STATUS_AR[key] || arabicLabel(status);
  return <span className={cn("inline rounded-full px-2.5 py-1 text-[11.5px] font-extrabold", map[key] || "bg-slate-100 text-slate-600")}>{label}</span>;
}

export function Shell({ sidebar, children, topbar }: { sidebar: ReactNode; children: ReactNode; topbar?: ReactNode }) {
  return (
    <div className="admin-shell min-h-screen bg-[#f3f6fd]">
      <div className="mx-auto flex max-w-[1400px] gap-5 p-4 lg:p-6">
        <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-[260px] shrink-0 overflow-y-auto rounded-[1.6rem] bg-[#0b1b33] p-5 text-white shadow-xl lg:block">
          {sidebar}
        </aside>
        <div className="min-w-0 flex-1">
          <div className="admin-mobile-nav mb-3 max-h-52 overflow-y-auto rounded-[1.4rem] p-3 text-white lg:hidden">{sidebar}</div>
          {topbar}
          <main className="mt-4 grid gap-5">{children}</main>
        </div>
      </div>
    </div>
  );
}

export function SideLink({ href, icon, label, active }: { href: string; icon: ReactNode; label: string; active?: boolean }) {
  return (
    <Link href={href} className={cn("flex items-center gap-3 rounded-2xl px-4 py-2.5 text-[13.5px] font-bold transition", active ? "bg-white text-slate-900 shadow" : "text-white/70 hover:bg-white/10 hover:text-white")}>
      <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/10">{icon}</span>{label}
    </Link>
  );
}
