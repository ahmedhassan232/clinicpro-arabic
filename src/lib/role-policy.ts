export const PLATFORM_ROLES = ["super_admin"] as const;
export const CLINIC_ADMIN_ROLES = ["org_owner", "org_admin", "clinic_admin"] as const;
export const CLINIC_STAFF_ROLES = [
  "org_owner",
  "org_admin",
  "clinic_admin",
  "branch_manager",
  "doctor",
  "receptionist",
  "accountant",
  "staff",
] as const;
export const PATIENT_ROLES = ["patient"] as const;

export function isAllowedClinicMembership(
  userRole: string,
  membershipRole: string,
  allowedRoles: readonly string[],
): boolean {
  return userRole !== "super_admin" && userRole === membershipRole && allowedRoles.includes(membershipRole);
}

const DOCTOR_SECTIONS = new Set([
  "dashboard", "patients", "appointments", "calendar", "doctors", "encounters",
  "medical-records", "prescriptions", "laboratory", "radiology", "services",
  "notifications", "profile", "clinic",
]);

const RECEPTION_SECTIONS = new Set([
  "dashboard", "patients", "appointments", "calendar", "doctors", "services",
  "notifications", "profile", "clinic",
]);

const BRANCH_MANAGER_SECTIONS = new Set([
  "dashboard", "patients", "appointments", "calendar", "doctors", "employees",
  "services", "inventory", "pharmacy", "invoices", "payments", "reports",
  "notifications", "clinic",
]);

const ACCOUNTANT_SECTIONS = new Set([
  "dashboard", "patients", "invoices", "payments", "expenses", "accounts",
  "reports", "subscription", "profile", "clinic",
]);

export function canAccessClinicSection(role: string, section: string): boolean {
  if (role === "org_owner" || role === "org_admin" || role === "clinic_admin") return true;
  if (role === "doctor") return DOCTOR_SECTIONS.has(section);
  if (role === "receptionist" || role === "staff") return RECEPTION_SECTIONS.has(section);
  if (role === "branch_manager") return BRANCH_MANAGER_SECTIONS.has(section);
  if (role === "accountant") return ACCOUNTANT_SECTIONS.has(section);
  return false;
}
