export const EGYPT_LOCALE = "ar-EG";
export const EGYPT_TIMEZONE = "Africa/Cairo";

export function formatArabicNumber(value: number | string | null | undefined): string {
  const num = typeof value === "string" ? Number(value) : value;
  if (num === null || num === undefined || !Number.isFinite(num)) return "٠";
  return new Intl.NumberFormat(EGYPT_LOCALE).format(num);
}

export function formatEgp(value: number | string | null | undefined): string {
  const num = typeof value === "string" ? Number(value) : value;
  if (num === null || num === undefined || !Number.isFinite(num)) return "٠ ج.م";
  return `${new Intl.NumberFormat(EGYPT_LOCALE, { maximumFractionDigits: 2 }).format(num)} ج.م`;
}

export function formatEgyptDate(value: Date | string | number | null | undefined): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(EGYPT_LOCALE, {
    timeZone: EGYPT_TIMEZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatEgyptDateTime(value: Date | string | number | null | undefined): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(EGYPT_LOCALE, {
    timeZone: EGYPT_TIMEZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatStatusAr(status: string | null | undefined): string {
  const value = String(status || "").trim().toLowerCase();
  const labels: Record<string, string> = {
    pending: "قيد الانتظار",
    confirmed: "مؤكد",
    checked_in: "تم تسجيل الوصول",
    "checked-in": "تم تسجيل الوصول",
    in_progress: "قيد التنفيذ",
    "in-progress": "قيد التنفيذ",
    completed: "مكتمل",
    cancelled: "ملغي",
    canceled: "ملغي",
    no_show: "لم يحضر",
    "no-show": "لم يحضر",
    paid: "مدفوع",
    unpaid: "غير مدفوع",
    partial: "مدفوع جزئيًا",
    active: "نشط",
    inactive: "غير نشط",
    suspended: "معلّق",
    trial: "تجريبي",
    past_due: "متأخر",
    open: "مفتوح",
    new: "جديد",
    approved: "معتمد",
    verified: "تم التحقق",
    draft: "مسودة",
    published: "منشور",
    normal: "عادي",
    high: "مرتفع",
    urgent: "عاجل",
    cash: "نقدًا",
    card: "بطاقة",
    bank_transfer: "تحويل بنكي",
    transfer: "تحويل",
    online: "إلكتروني",
  };
  if (status && /\p{Script=Arabic}/u.test(status)) return status;
  return labels[value] || "غير محدد";
}

export function formatRoleAr(role: string | null | undefined): string {
  const value = String(role || "").toLowerCase();
  const labels: Record<string, string> = {
    super_admin: "مدير المنصة",
    org_owner: "مالك المؤسسة",
    org_admin: "مدير المؤسسة",
    clinic_admin: "مدير العيادة",
    branch_manager: "مدير الفرع",
    doctor: "طبيب",
    receptionist: "موظف استقبال",
    accountant: "محاسب",
    nurse: "تمريض",
    staff: "موظف",
    patient: "مريض",
  };
  if (role && /\p{Script=Arabic}/u.test(role)) return role;
  return labels[value] || "غير محدد";
}

export function formatSpecialtyAr(specialty: string | null | undefined): string {
  if (!specialty) return "—";
  if (/\p{Script=Arabic}/u.test(specialty)) return specialty;
  const labels: Record<string, string> = {
    dentistry: "طب الأسنان", dermatology: "الجلدية", cardiology: "القلب",
    pediatrics: "طب الأطفال", "general medicine": "الباطنة العامة", "internal medicine": "الباطنة",
    ophthalmology: "العيون", gynecology: "النساء والتوليد", orthopedics: "العظام",
    neurology: "المخ والأعصاب", psychiatry: "الطب النفسي", urology: "المسالك البولية",
    ent: "الأنف والأذن والحنجرة", surgery: "الجراحة العامة", physiotherapy: "العلاج الطبيعي",
    nutrition: "التغذية", radiology: "الأشعة", laboratory: "المختبر", oncology: "الأورام",
    pulmonology: "الصدر", nephrology: "الكلى", rheumatology: "الروماتيزم",
  };
  return labels[specialty.trim().toLowerCase()] || "تخصص غير محدد";
}

export function formatGenderAr(gender: string | null | undefined): string {
  if (!gender) return "غير محدد";
  if (/\p{Script=Arabic}/u.test(gender)) return gender;
  const labels: Record<string, string> = { male: "ذكر", female: "أنثى", other: "آخر" };
  return labels[gender.trim().toLowerCase()] || "غير محدد";
}
