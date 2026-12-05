"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton({ className = "" }: { className?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  async function logout() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/v1/auth/logout", { method: "POST", credentials: "same-origin" });
      if (!response.ok) throw new Error("فشل تسجيل الخروج");
      router.replace("/login");
    } catch {
      setBusy(false);
      setError("تعذر تسجيل الخروج. يُرجى المحاولة مرة أخرى.");
    }
  }
  return (
    <>
      <button type="button" onClick={logout} disabled={busy} className={className}>
        {busy ? "جاري تسجيل الخروج…" : "تسجيل الخروج"}
      </button>
      {error && <span role="alert" className="ms-2 text-sm text-rose-700">{error}</span>}
    </>
  );
}
