"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";

export const NAVY = "#0e2f4d";
export const BLUE = "#1a73e8";

export function Spark({ points = "0,22 15,18 30,20 45,8 60,12 75,6", color = "#22c55e", w = 110, h = 30 }: { points?: string; color?: string; w?: number; h?: number }) {
  return (
    <svg width={w} height={h} viewBox="0 0 110 30" fill="none">
      <polyline points={points} stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      {points.split(" ").map((p, i) => {
        const [x, y] = p.split(",").map(Number);
        return <circle key={i} cx={x} cy={y} r="2.2" fill={color} />;
      })}
    </svg>
  );
}

export function LineChart({ seriesA = [8, 12, 7, 10, 13, 9, 14], seriesB = [5, 5, 3, 7, 7, 5, 5] }: { seriesA?: number[]; seriesB?: number[] }) {
  const W = 560, H = 190, P = 28;
  const max = 15;
  const X = (i: number) => P + (i * (W - P * 2)) / (seriesA.length - 1);
  const Y = (v: number) => H - P - (v / max) * (H - P * 2);
  const path = (s: number[]) => s.map((v, i) => `${i === 0 ? "M" : "L"}${X(i)},${Y(v)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 200 }}>
      {[0.25, 0.5, 0.75].map((f, i) => (
        <line key={i} x1={P} x2={W - P} y1={H * f} y2={H * f} stroke="#e6edf5" strokeWidth="1" />
      ))}
      <path d={path(seriesA)} stroke={BLUE} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      {seriesA.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r="3.4" fill={BLUE} stroke="#fff" strokeWidth="1.6" />)}
      <path d={path(seriesB)} stroke="#22c55e" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {seriesB.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r="3" fill="#fff" stroke="#22c55e" strokeWidth="2" />)}
      {["٢٧ نوفمبر", "٢٨ نوفمبر", "٢٩ نوفمبر", "٣٠ نوفمبر", "١ ديسمبر", "٢ ديسمبر", "٣ ديسمبر"].map((d, i) => (
        <text key={d} x={X(i)} y={H - 6} fontSize="10" fill="#94a3b8" textAnchor="middle">{d}</text>
      ))}
    </svg>
  );
}

export function Donut({ value = 36, segments = [15, 6, 6, 4, 4, 1] }: { value?: number; segments?: number[]; bilingual?: boolean }) {
  const colors = ["#0e9f6e", "#1a73e8", "#22c55e", "#e02424", "#ff8a00", "#93c5fd"];
  const total = segments.reduce((a, b) => a + b, 0);
  const R = 54, C = 2 * Math.PI * R;
  const labels: [string, number][] = [
    ["محجوز", 1], ["مؤكد", 6], ["حضر", 6],
    ["مكتمل", 15], ["ملغي", 4], ["لم يحضر", 4],
  ];
  return (
    <div className="flex items-center gap-5">
      <svg width="150" height="150" viewBox="0 0 150 150">
        <circle cx="75" cy="75" r={R} fill="none" stroke="#eef2f7" strokeWidth="18" />
        {segments.map((s, i) => {
          const frac = s / total;
          const dash = `${frac * C} ${C - frac * C}`;
          const offset = segments.slice(0, i).reduce((sum, segment) => sum + segment, 0);
          const rot = (offset / total) * 360;
          return <circle key={i} cx="75" cy="75" r={R} fill="none" stroke={colors[i % colors.length]} strokeWidth="18" strokeDasharray={dash} transform={`rotate(${-90 + rot} 75 75)`} strokeLinecap="butt" />;
        })}
        <text x="75" y="72" textAnchor="middle" fontSize="22" fontWeight="900" fill="#0f172a">{new Intl.NumberFormat("ar-EG").format(value)}</text>
        <text x="75" y="90" textAnchor="middle" fontSize="11" fill="#64748b">موعد</text>
      </svg>
      <div className="grid gap-1.5 text-[13px]">
        {labels.map(([ar, v], i) => (
          <p key={ar} className="flex items-center gap-2 font-bold text-slate-600">
            <i className="h-2.5 w-2.5 rounded-full" style={{ background: colors[i % colors.length] }} />
            {ar}<span className="ms-auto ps-6 font-black text-slate-800">{new Intl.NumberFormat("ar-EG").format(v)}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

type NavItem = { slug: string; ar: string; icon: string };

const LINKS: NavItem[] = [
  { slug: "dashboard", ar: "لوحة التحكم", icon: "▦" },
  { slug: "patients", ar: "المرضى", icon: "◉" },
  { slug: "appointments", ar: "المواعيد", icon: "▤" },
  { slug: "doctors", ar: "الأطباء", icon: "✚" },
  { slug: "laboratory", ar: "طلبات المعمل", icon: "◍" },
  { slug: "invoices", ar: "الحسابات", icon: "▦" },
  { slug: "reports", ar: "التقارير", icon: "◫" },
  { slug: "insurance", ar: "التأمين", icon: "⬣" },
  { slug: "inventory", ar: "المخزون", icon: "⬒" },
  { slug: "branches", ar: "الفروع", icon: "▥" },
  { slug: "employees", ar: "الموظفون", icon: "⍾" },
  { slug: "roles", ar: "الأدوار والنطاقات", icon: "⬔" },
  { slug: "notifications", ar: "الإشعارات", icon: "♪" },
  { slug: "settings", ar: "أمان الحساب", icon: "⬓" },
  { slug: "audit-logs", ar: "سجل العمليات", icon: "☰" },
];

export function ClinicShell({
  children,
  active = "dashboard",
  role = "clinic",
  userName = "مستخدم العيادة",
  organizationName = "العيادة",
  branchCount = 0,
}: {
  children: ReactNode;
  active?: string;
  role?: "clinic" | "patient";
  userName?: string;
  organizationName?: string;
  branchCount?: number;
}) {
  const router = useRouter();
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const navLinks: NavItem[] = role === "patient" ? [
    { slug: "dashboard", ar: "صحتي", icon: "▦" },
    { slug: "appointments", ar: "مواعيدي", icon: "▤" },
    { slug: "book", ar: "احجز زيارة", icon: "+" },
    { slug: "prescriptions", ar: "وصفاتي", icon: "✚" },
    { slug: "results", ar: "نتائجي", icon: "◍" },
    { slug: "invoices", ar: "فواتيري", icon: "▤" },
    { slug: "profile", ar: "ملفي", icon: "◉" },
    { slug: "settings", ar: "الإعدادات", icon: "⚙" },
  ] : LINKS;
  const navHref = (slug: string) => role === "patient" ? `/portal/${slug}` : slug === "dashboard" ? "/app/dashboard" : `/app/${slug}`;
  const avatarLetter = userName.trim()[0] || "ك";

  return (
    <div dir="rtl" lang="ar-EG" className="clinic-shell min-h-screen bg-[#eef3f9] text-slate-800" style={{ fontFamily: "Cairo, IBM Plex Sans Arabic, sans-serif" }}>
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 flex-col px-4 py-5 lg:flex" style={{ background: NAVY }}>
          <div className="flex items-center justify-between px-2">
            <span className="flex items-center gap-2 font-black text-white text-lg">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-xl">✚</span> كلينيك برو
            </span>
          </div>
          <div className="mt-5 rounded-2xl bg-white/[.07] p-4 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white font-black text-rose-600 ring-4 ring-white/20">{avatarLetter}</span>
            <p className="mt-2 text-sm font-black text-white">أهلًا {userName}</p>
            <p className="text-[11px] text-white/50">{role === "patient" ? "بوابة المريض" : organizationName}</p>
            <div className="mt-3 flex justify-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white">♪</span>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white">⍾</span>
              <button
                type="button"
                disabled={logoutBusy}
                title="تسجيل الخروج"
                onClick={async () => {
                  if (logoutBusy) return;
                  setLogoutBusy(true);
                  setLogoutError(false);
                  try {
                    const response = await fetch("/api/v1/auth/logout", { method: "POST", credentials: "same-origin" });
                    if (!response.ok) throw new Error("فشل تسجيل الخروج");
                    router.replace("/login");
                  } catch {
                    setLogoutBusy(false);
                    setLogoutError(true);
                  }
                }}
                className="grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-rose-500 text-white transition hover:bg-rose-600 disabled:cursor-wait disabled:opacity-60"
              >
                {logoutBusy ? "…" : "↩"}
              </button>
              {logoutError && <span role="alert" className="text-[10px] font-bold text-rose-100">تعذر الخروج.</span>}
            </div>
          </div>
          <nav className="mt-4 grid flex-1 gap-1 overflow-y-auto">
            {navLinks.map((l) => {
              const href = navHref(l.slug);
              const on = active === l.slug;
              return (
                <Link key={l.slug} href={href} className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-[13.5px] font-bold transition ${on ? "bg-[#1a73e8] text-white shadow-lg shadow-blue-900/40" : "text-white/65 hover:bg-white/10 hover:text-white"}`}>
                  <span className="text-base">{l.icon}</span>{l.ar}
                </Link>
              );
            })}
          </nav>
          <div className="mt-3 rounded-2xl bg-white/[.06] p-3 text-[11px] leading-relaxed text-white/60">
            {role === "patient" ? "سجلات عيادتك" : organizationName}<br />
            {role === "patient" ? "بوابة المريض" : `الفروع: ${new Intl.NumberFormat("ar-EG").format(branchCount)}`}
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3 lg:hidden" style={{ background: NAVY }}>
            <Link href="/app/dashboard" className="font-black text-white">كلينيك برو</Link>
            <span className="ms-auto flex gap-2">
              <Link href="/portal/dashboard" className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold text-white">المريض</Link>
            </span>
          </div>
          <nav aria-label="التنقل في العيادة" className="mobile-clinic-nav flex gap-2 overflow-x-auto px-4 py-2 lg:hidden">
            {navLinks.map((l) => (
              <Link key={l.slug} href={navHref(l.slug)} aria-current={active === l.slug ? "page" : undefined} className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-extrabold ${active === l.slug ? "bg-blue-700 text-white" : "bg-white text-slate-600"}`}>
                {l.ar}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3 px-5 pt-4">
            <div className="flex items-center gap-2">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white font-black text-rose-600 shadow">{avatarLetter}</span>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white shadow">♪</span>
              <span className="hidden rounded-full bg-white px-4 py-2 text-xs font-black shadow sm:block">
                {new Intl.DateTimeFormat("ar-EG", {
                  dateStyle: "medium",
                  timeZone: "Africa/Cairo",
                }).format(new Date())}
              </span>
            </div>
            <div className="ms-auto flex w-full max-w-xl items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow">
              <span className="text-slate-400">⌕</span>
              <input placeholder="ابحث عن مريض أو موعد أو طبيب…" className="w-full bg-transparent text-sm outline-none" />
            </div>
          </div>
          <main className="grid gap-4 p-5">
            {children}
            <p className="flex flex-wrap justify-between gap-2 px-1 pt-2 text-[11px] text-slate-400">
              <span>كلينيك برو · الجنيه المصري · توقيت القاهرة</span>
              <span>البيانات محدثة لحظيًا من قاعدة بيانات العيادة · © كلينيك برو ٢٠٢٦ — جميع الحقوق محفوظة</span>
            </p>
          </main>
        </div>
      </div>
    </div>
  );
}

export function WelcomeBanner({ name = "مستخدم العيادة", count = 0 }: { name?: string; count?: number }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-gradient-to-l from-[#1a73e8] to-[#3b8bf0] p-5 text-white shadow-lg shadow-blue-500/25">
      <span className="grid h-10 w-10 place-items-center rounded-full bg-white/20">⇄</span>
      <div>
        <p className="font-black">أهلًا {name}، {new Intl.NumberFormat("ar-EG").format(count)} موعد اليوم</p>
        <p className="text-xs text-white/75">راجع جدول اليوم وابدأ الاستقبال من هنا</p>
      </div>
      <Link href="/app/appointments" className="ms-auto rounded-xl bg-white px-5 py-2.5 text-sm font-black text-[#1a73e8]">فتح المواعيد ⤢</Link>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  href,
  action,
}: {
  title: string;
  description: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
      <p className="font-black text-slate-700">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
      {href && action && (
        <Link href={href} className="mt-4 inline-flex rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-black text-white">
          {action}
        </Link>
      )}
    </div>
  );
}

export function Kpi({ labelEn, labelAr, label, value, unit, subEn, subAr, sub, chipEn, chipAr, chip, children, dark = false }: {
  labelEn?: string; labelAr?: string; label?: string;
  value: string; unit?: string;
  subEn?: string; subAr?: string; sub?: string;
  chipEn?: string; chipAr?: string; chip?: string;
  children?: ReactNode; dark?: boolean;
}) {
  const L = label ?? labelAr ?? labelEn ?? "";
  const S = sub ?? subAr ?? subEn;
  const C = chip ?? chipAr ?? chipEn;
  return (
    <div className={`clinic-kpi rounded-2xl p-5 shadow-sm ${dark ? "text-white" : "bg-white"}`} style={dark ? { background: "#0e2f4d" } : undefined}>
      <div className="flex items-center justify-between gap-2">
        <p className={`text-[13px] font-black ${dark ? "text-white" : "text-slate-700"}`}>{L}</p>
        {C && <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-500">{C}</span>}
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <div>
          <p className="text-[26px] font-black leading-none">{value} <span className="text-xs font-bold opacity-60">{unit}</span></p>
          {S && <p className="mt-1.5 text-[11.5px] text-slate-400">{S}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}

export function Card({ titleEn, titleAr, title, subEn, subAr, sub, chip, action, children }: {
  titleEn?: string; titleAr?: string; title?: string;
  subEn?: string; subAr?: string; sub?: string;
  chip?: string; action?: ReactNode; children: ReactNode;
}) {
  const T = title ?? titleAr ?? titleEn ?? "";
  const S = sub ?? subAr ?? subEn;
  return (
    <section className="clinic-card rounded-2xl bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div><h3 className="font-black text-[15px]">{T}</h3>{S && <p className="mt-0.5 text-[12px] text-slate-400">{S}</p>}</div>
        <div className="flex items-center gap-2">{chip && <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-500">{chip}</span>}{action}</div>
      </div>
      {children}
    </section>
  );
}
