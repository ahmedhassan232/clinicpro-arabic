import { redirect } from "next/navigation";
import { currentUser, sessionCookiePresent } from "@/lib/auth";
import { ForbiddenView } from "@/components/forbidden";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();

  if (!user) {
    const reason = await sessionCookiePresent() ? "&reason=expired" : "";
    redirect(`/login?next=/admin/dashboard${reason}`);
  }

  if (user.role !== "super_admin") {
    return (
      <ForbiddenView
        role={user.role}
        title="403 — مدير المنصة فقط"
        message="هذه المنطقة مخصصة لمشرفي المنصة فقط."
      />
    );
  }

  return <>{children}</>;
}
