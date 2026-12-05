import { redirect } from "next/navigation";
import { currentUser, sessionCookiePresent } from "@/lib/auth";
import { CLINIC_STAFF_ROLES, requireOrgContext } from "@/lib/rbac";
import { ForbiddenView } from "@/components/forbidden";

export default async function ClinicAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await requireOrgContext(CLINIC_STAFF_ROLES);

  if (!auth.ok) {
    if (auth.status === 401) {
      const reason = await sessionCookiePresent() ? "&reason=expired" : "";
      redirect(`/login?next=/app/dashboard${reason}`);
    }
    const user = await currentUser();
    return (
      <ForbiddenView
        role={user?.role}
        title="403 — مساحة العيادة مقيدة"
        message={auth.error}
      />
    );
  }

  return <>{children}</>;
}
