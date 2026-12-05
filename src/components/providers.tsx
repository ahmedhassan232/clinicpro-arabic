"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { Lang } from "@/lib/i18n";

const LangCtx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (en: string, ar: string) => string }>({
  lang: "ar",
  setLang: () => {},
  t: (_en, ar) => ar,
});

function applyArabicRtl() {
  document.documentElement.lang = "ar-EG";
  document.documentElement.dir = "rtl";
}

export function LangProvider({ children }: { children: ReactNode; initialLang?: Lang }) {
  useEffect(() => {
    applyArabicRtl();
  }, []);

  const setLang = () => {
    applyArabicRtl();
  };

  const t = (_en: string, ar: string) => ar;
  return <LangCtx.Provider value={{ lang: "ar", setLang, t }}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);

/** Disabled in Arabic-only mode */
export function LangToggle(_props: { variant?: "glass" | "outline" | "navy" }) {
  return null;
}

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        const el = document.documentElement;
        el.classList.toggle("dark");
        setDark(el.classList.contains("dark"));
      }}
      className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/10 text-sm backdrop-blur transition hover:bg-white/20"
      aria-label="تبديل المظهر"
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}
