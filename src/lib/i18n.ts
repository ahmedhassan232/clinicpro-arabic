export type Lang = "ar";

export const STR = {
  product: { en: "المنتج", ar: "المنتج" },
  specialties: { en: "التخصصات", ar: "التخصصات" },
  solutions: { en: "الحلول", ar: "الحلول" },
  pricing: { en: "الأسعار", ar: "الأسعار" },
  blog: { en: "المدونة", ar: "المدونة" },
  about: { en: "من نحن", ar: "من نحن" },
  login: { en: "تسجيل الدخول", ar: "تسجيل الدخول" },
  bookDemo: { en: "احجز عرضًا", ar: "احجز عرضًا" },
  startTrial: { en: "ابدأ التجربة المجانية", ar: "ابدأ التجربة المجانية" },
  dashboard: { en: "لوحة التحكم", ar: "لوحة التحكم" },
  patients: { en: "المرضى", ar: "المرضى" },
  appointments: { en: "المواعيد", ar: "المواعيد" },
  doctors: { en: "الأطباء", ar: "الأطباء" },
  laboratory: { en: "طلبات المعمل", ar: "طلبات المعمل" },
  invoices: { en: "الحسابات", ar: "الحسابات" },
  reports: { en: "التقارير", ar: "التقارير" },
  insurance: { en: "التأمين", ar: "التأمين" },
  inventory: { en: "المخزون", ar: "المخزون" },
  branches: { en: "الفروع", ar: "الفروع" },
  employees: { en: "الموظفون", ar: "الموظفون" },
  roles: { en: "الأدوار والنطاقات", ar: "الأدوار والنطاقات" },
  notifications: { en: "الإشعارات", ar: "الإشعارات" },
  settings: { en: "أمان الحساب", ar: "أمان الحساب" },
  auditLogs: { en: "سجل العمليات", ar: "سجل العمليات" },
  search: { en: "ابحث عن مريض أو موعد أو طبيب…", ar: "ابحث عن مريض أو موعد أو طبيب…" },
  viewAll: { en: "عرض الكل", ar: "عرض الكل" },
  exportCsv: { en: "تصدير البيانات", ar: "تصدير البيانات" },
  new: { en: "+ جديد", ar: "+ جديد" },
  backToDash: { en: "لوحة التحكم", ar: "لوحة التحكم" },
  welcomeHi: { en: "أهلًا", ar: "أهلًا" },
  todayAppts: { en: "موعد اليوم", ar: "موعد اليوم" },
  openToday: { en: "فتح جدول اليوم", ar: "فتح جدول اليوم" },
  reviewReception: { en: "راجع جدول اليوم وابدأ الاستقبال من هنا", ar: "راجع جدول اليوم وابدأ الاستقبال من هنا" },
  heroTitleA: { en: "أدِر عيادتك.", ar: "أدِر عيادتك." },
  heroTitleB: { en: "وارتقِ برعايتك الصحية.", ar: "وارتقِ برعايتك الصحية." },
  heroSub: {
    en: "المواعيد، السجلات الطبية، الحسابات، بوابة المريض وتطبيقات الجوال — منصة متكاملة للأطباء والعيادات والمراكز والمستشفيات في مصر.",
    ar: "المواعيد، السجلات الطبية، الحسابات، بوابة المريض وتطبيقات الجوال — منصة متكاملة للأطباء والعيادات والمراكز والمستشفيات في مصر.",
  },
  heroBadge: { en: "🇪🇬 مصمم للرعاية الصحية في مصر", ar: "🇪🇬 مصمم للرعاية الصحية في مصر" },
  trustedBy: { en: "موثوق من", ar: "موثوق من" },
  trialNote: { en: "تجربة مجانية ١٤ يومًا · بدون بطاقة · إعداد في ٥ دقائق", ar: "تجربة مجانية ١٤ يومًا · بدون بطاقة · إعداد في ٥ دقائق" },
} as const;

export type StrKey = keyof typeof STR;

export function pick(_lang: Lang | string, _en: string, ar: string) {
  return ar;
}

export function getCookieLang(_cookieHeader: string | null): Lang {
  return "ar";
}
