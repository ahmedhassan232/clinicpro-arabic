import { redirect } from "next/navigation";
import { currentUser, defaultRedirectForRole, sessionCookiePresent } from "@/lib/auth";
import { PATIENT_ROLES, requireOrgContext } from "@/lib/rbac";
import { ForbiddenView } from "@/components/forbidden";

export default async function PatientPortalLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) {
    const reason = await sessionCookiePresent() ? "&reason=expired" : "";
    redirect(`/login?next=/portal/dashboard${reason}`);
  }
  if (user.role !== "patient") redirect(defaultRedirectForRole(user.role));
  const patient = await requireOrgContext(PATIENT_ROLES);
  if (!patient.ok) {
    return (
      <ForbiddenView
        role={user.role}
        homeHref="/onboarding"
        title="403 — مطلوب ملف مريض"
        message="هذا الحساب غير مرتبط بملف مريض نشط في العيادة. تواصل مع العيادة لربط حسابك."
      />
    );
  }
  return children;
}
