export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function formatEGP(n: number) {
  return new Intl.NumberFormat("ar-EG", { style: "currency", currency: "EGP", maximumFractionDigits: 0 }).format(n);
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat("ar-EG").format(n);
}

const ARABIC_LABELS: Record<string, string> = {
  confirmed: "مؤكد", pending: "قيد الانتظار", completed: "مكتمل", cancelled: "ملغي", canceled: "ملغي",
  paid: "مدفوع", unpaid: "غير مدفوع", partially_paid: "مدفوع جزئيًا", active: "نشط", inactive: "غير نشط",
  suspended: "موقوف", trial: "تجريبي", trialing: "فترة تجريبية", past_due: "متأخر السداد", overdue: "متأخر",
  open: "مفتوح", closed: "مغلق", new: "جديد", requested: "مطلوب", processing: "قيد التنفيذ", verified: "تم التحقق",
  approved: "معتمد", rejected: "مرفوض", failed: "فشل", refunded: "مسترد", expired: "منتهي الصلاحية",
  scheduled: "مجدول", checked_in: "تم تسجيل الحضور", in_progress: "جارٍ التنفيذ", no_show: "لم يحضر",
  doctor: "طبيب", receptionist: "موظف استقبال", accountant: "محاسب", staff: "موظف", patient: "مريض",
  org_owner: "مالك المؤسسة", org_admin: "مدير المؤسسة", clinic_admin: "مدير العيادة", branch_manager: "مدير الفرع", super_admin: "مدير المنصة",
  cash: "نقدًا", card: "بطاقة", bank_transfer: "تحويل بنكي", online: "إلكتروني", insurance: "تأمين",
  male: "ذكر", female: "أنثى", high: "مرتفع", normal: "طبيعي", low: "منخفض", urgent: "عاجل",
  sms: "رسالة نصية", email: "بريد إلكتروني", whatsapp: "واتساب", push: "إشعار فوري",
  login: "تسجيل دخول", logout: "تسجيل خروج", login_success: "تسجيل دخول ناجح", login_failed: "فشل تسجيل الدخول",
  create: "إضافة سجل", update: "تعديل سجل", delete: "حذف سجل", patient_created: "إضافة مريض",
  patient_updated: "تعديل ملف مريض", appointment_created: "حجز موعد", appointment_updated: "تعديل موعد",
  invoice_created: "إنشاء فاتورة", payment_recorded: "تسجيل دفعة", users: "المستخدمون", patients: "المرضى",
  doctors: "الأطباء", appointments: "المواعيد", invoices: "الفواتير", transactions: "المعاملات",
  plans: "الخطط", organizations: "المؤسسات", branches: "الفروع", memberships: "العضويات",
  prescriptions: "الوصفات", lab_requests: "طلبات المعمل", radiology_requests: "طلبات الأشعة",
  expenses: "المصروفات", support_tickets: "تذاكر الدعم",
};

/** Translate known enum values for display without changing stored/API values. */
export function arabicLabel(value: string | null | undefined): string {
  if (!value) return "—";
  if (/\p{Script=Arabic}/u.test(value)) return value;
  return ARABIC_LABELS[value.toLowerCase()] ?? "عملية أخرى";
}

export const IMAGES = {
  heroDoctor:
    "https://images.pexels.com/photos/39192386/pexels-photo-39192386.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  doctorTablet:
    "https://images.pexels.com/photos/39192368/pexels-photo-39192368.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  doctorPhone:
    "https://images.pexels.com/photos/8413399/pexels-photo-8413399.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  corridor:
    "https://images.pexels.com/photos/4173250/pexels-photo-4173250.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  ipad: "https://images.pexels.com/photos/5452300/pexels-photo-5452300.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  office:
    "https://images.pexels.com/photos/4989172/pexels-photo-4989172.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
};
