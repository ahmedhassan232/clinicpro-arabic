import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { branches, doctors, memberships, organizations, patients } from "@/db/schema";
import { AuthUser, currentUser } from "@/lib/auth";
import { isAllowedClinicMembership } from "@/lib/role-policy";

export {
  PLATFORM_ROLES,
  CLINIC_ADMIN_ROLES,
  CLINIC_STAFF_ROLES,
  PATIENT_ROLES,
  canAccessClinicSection,
  isAllowedClinicMembership,
} from "@/lib/role-policy";

export interface OrgContext {
  user: AuthUser;
  organizationId: number;
  branchId: number | null;
  membershipRole: string;
  doctorId: number | null;
  patientId: number | null;
}

export type AuthCheckResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: 401 | 403; error: string };

export async function requirePlatformAdmin(): Promise<AuthCheckResult<AuthUser>> {
  const user = await currentUser();
  if (!user) {
    return { ok: false, status: 401, error: "يجب تسجيل الدخول للمتابعة" };
  }
  if (user.role !== "super_admin") {
    return { ok: false, status: 403, error: "هذه العملية مخصصة لمدير المنصة فقط" };
  }
  return { ok: true, data: user };
}

export async function requireOrgContext(
  allowedRoles: readonly string[],
): Promise<AuthCheckResult<OrgContext>> {
  const user = await currentUser();
  if (!user) {
    return { ok: false, status: 401, error: "يجب تسجيل الدخول للمتابعة" };
  }
  if (!allowedRoles.includes(user.role)) {
    return { ok: false, status: 403, error: "ليست لديك صلاحية كافية لتنفيذ هذا الإجراء" };
  }

  if (user.role === "patient") {
    const [patient] = await db
      .select({
        id: patients.id,
        organizationId: patients.organizationId,
      })
      .from(patients)
      .innerJoin(organizations, eq(patients.organizationId, organizations.id))
      .where(and(
        eq(patients.userId, user.id),
        eq(organizations.isActive, true),
      ))
      .limit(1);
    if (!patient) {
      return {
        ok: false,
        status: 403,
        error: "لا يوجد ملف مريض نشط مرتبط بهذا الحساب",
      };
    }
    return {
      ok: true,
      data: {
        user,
        organizationId: patient.organizationId,
        branchId: null,
        membershipRole: "patient",
        doctorId: null,
        patientId: patient.id,
      },
    };
  }

  // 1. Check active membership in an active organization
  const membershipRows = await db
    .select({
      organizationId: memberships.organizationId,
      branchId: memberships.branchId,
      role: memberships.role,
    })
    .from(memberships)
    .innerJoin(organizations, eq(memberships.organizationId, organizations.id))
    .where(
      and(
        eq(memberships.userId, user.id),
        eq(memberships.isActive, true),
        eq(organizations.isActive, true),
      ),
    )
    .limit(1);

  const membership = membershipRows[0];
  if (
    !membership ||
    !isAllowedClinicMembership(user.role, membership.role, allowedRoles)
  ) {
    return {
      ok: false,
      status: 403,
      error: "لا توجد عضوية نشطة مطابقة لدورك في أي مؤسسة",
    };
  }

  if (membership.role === "branch_manager" && membership.branchId === null) {
    return {
      ok: false,
      status: 403,
      error: "يجب ربط مدير الفرع بفرع نشط داخل المؤسسة",
    };
  }

  // Membership branch IDs are not constrained by a foreign key in the legacy
  // schema, so verify branch ownership and activity before using that scope.
  if (membership.branchId !== null) {
    const [branch] = await db
      .select({ id: branches.id })
      .from(branches)
      .where(and(
        eq(branches.id, membership.branchId),
        eq(branches.organizationId, membership.organizationId),
        eq(branches.isActive, true),
      ))
      .limit(1);
    if (!branch) {
      return {
        ok: false,
        status: 403,
        error: "لا توجد عضوية فرع نشطة لهذا الحساب",
      };
    }
  }

  // Resolve linked clinical records only inside the authorized organization.
  const doctorRows = await db
    .select({
      id: doctors.id,
      organizationId: doctors.organizationId,
      branchId: doctors.branchId,
    })
    .from(doctors)
    .where(and(
      eq(doctors.userId, user.id),
      eq(doctors.organizationId, membership.organizationId),
      ...(membership.branchId ? [eq(doctors.branchId, membership.branchId)] : []),
    ))
    .limit(1);

  const doctor = doctorRows[0];
  if (
    membership.role === "doctor" &&
    membership.branchId &&
    doctor?.branchId &&
    membership.branchId !== doctor.branchId
  ) {
    return {
      ok: false,
      status: 403,
      error: "فرع الطبيب لا يطابق الفرع المرتبط بالعضوية النشطة",
    };
  }
  if (membership.role === "doctor" && doctor?.branchId !== null && doctor?.branchId !== undefined) {
    const [doctorBranch] = await db
      .select({ id: branches.id })
      .from(branches)
      .where(and(
        eq(branches.id, doctor.branchId),
        eq(branches.organizationId, membership.organizationId),
        eq(branches.isActive, true),
      ))
      .limit(1);
    if (!doctorBranch) {
      return {
        ok: false,
        status: 403,
        error: "تعيين فرع الطبيب غير صالح أو غير نشط",
      };
    }
  }

  const patientRows = await db
    .select({
      id: patients.id,
      organizationId: patients.organizationId,
    })
    .from(patients)
    .where(and(eq(patients.userId, user.id), eq(patients.organizationId, membership.organizationId)))
    .limit(1);

  return {
    ok: true,
    data: {
      user,
      organizationId: membership.organizationId,
      branchId: membership.role === "doctor"
        ? doctor?.branchId ?? membership.branchId
        : membership.branchId,
      membershipRole: membership.role,
      doctorId: doctor?.id ?? null,
      patientId: patientRows[0]?.id ?? null,
    },
  };
}
