import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { LangProvider } from "@/components/providers";

export const metadata: Metadata = {
  title: { default: "كلينيك برو — إدارة العيادات والمراكز الطبية في مصر", template: "%s · كلينيك برو" },
  description:
    "نظام إدارة العيادات والمراكز الطبية في مصر: المواعيد، السجلات الطبية، الوصفات، الحسابات، بوابة المريض وتطبيقات الهاتف باللغة العربية.",
  metadataBase: new URL("https://clinicpro.eg"),
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: "كلينيك برو",
    title: "كلينيك برو — نظام تشغيل العيادات في مصر",
    description: "المواعيد، السجلات الطبية، الحسابات، بوابة المريض وتطبيقات الهاتف في منصة عربية متكاملة.",
  },
  twitter: {
    card: "summary_large_image",
    title: "كلينيك برو",
    description: "أدِر عيادتك وارتقِ برعايتك الصحية في مصر.",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar-EG" dir="rtl">
      <body className="bg-[#f6f9ff] text-slate-900 antialiased">
        <LangProvider initialLang="ar">{children}</LangProvider>
      </body>
    </html>
  );
}
