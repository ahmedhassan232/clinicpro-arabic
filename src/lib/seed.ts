import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import * as S from "@/db/schema";
import { hashPassword } from "@/lib/password";

const DEMO_ORG_SLUG = "cairo-smile-demo";

async function seedStep(name: string, run: () => Promise<void>): Promise<boolean> {
  try {
    await run();
    return true;
  } catch (error) {
    const errorType = error instanceof Error ? error.name : "UnknownError";
    console.error(`[seed] ${name} seed step failed (${errorType})`);
    return false;
  }
}

export async function ensureSeed() {
  let failed = false;
  if (!await seedStep("plans", async () => {
    await db.insert(S.plans).values([
      { slug: "starter", name: "البداية", description: "للأطباء المستقلين", priceMonthlyEgp: "499", priceAnnualEgp: "4990", maxDoctors: 1, maxBranches: 1, maxEmployees: 3, maxPatients: 1000, features: ["المواعيد والتذكيرات", "السجل والوصفات الطبية", "بوابة المريض"], sortOrder: 1 },
      { slug: "professional", name: "الاحترافية", description: "للعيادات المتنامية", priceMonthlyEgp: "1199", priceAnnualEgp: "11990", maxDoctors: 5, maxBranches: 1, maxEmployees: 15, maxPatients: 10000, features: ["التحاليل والأشعة", "المخزون والصيدلية", "التقارير والتصدير"], sortOrder: 2 },
      { slug: "business", name: "Business", description: "For centers & chains", priceMonthlyEgp: "2499", priceAnnualEgp: "24990", maxDoctors: 20, maxBranches: 5, maxEmployees: 50, maxPatients: 50000, features: ["Multi-branch analytics", "Telemedicine", "API access"], sortOrder: 3 },
      { slug: "enterprise", name: "Enterprise", description: "For hospitals & groups", priceMonthlyEgp: "0", priceAnnualEgp: "0", maxDoctors: 999, maxBranches: 999, maxEmployees: 999, maxPatients: 999999, features: ["Unlimited scale", "Custom integrations", "SLA"], sortOrder: 4 },
    ]).onConflictDoNothing({ target: S.plans.slug });
  })) failed = true;

  if (!await seedStep("specialties", async () => {
    const specialties = [
      ["dentistry", "Dentistry", "طب الأسنان"], ["dermatology", "Dermatology", "الجلدية"],
      ["cardiology", "Cardiology", "القلب"], ["pediatrics", "Pediatrics", "طب الأطفال"],
      ["general-medicine", "General Medicine", "الباطنة العامة"], ["ophthalmology", "Ophthalmology", "العيون"],
    ] as const;
    for (const [slug, nameEn, nameAr] of specialties) {
      await db.insert(S.specialties).values({ slug, nameEn, nameAr }).onConflictDoNothing({ target: S.specialties.slug });
    }
  })) failed = true;

  // Core plans and specialties may be initialized in any environment. Demo
  // tenants and users require an explicit opt-in and are never created in prod.
  if (process.env.NODE_ENV === "production") {
    if (failed) throw new Error("One or more seed steps failed");
    return;
  }

  if (process.env.SEED_DEMO !== "true") {
    if (failed) throw new Error("One or more seed steps failed");
    return;
  }

  let organizationId: number | null = null;
  let branchId: number | null = null;
  if (!await seedStep("demo organization", async () => {
    const [created] = await db.insert(S.organizations).values({ name: "Cairo Smile Demo", slug: DEMO_ORG_SLUG, type: "clinic", city: "New Cairo" })
      .onConflictDoNothing({ target: S.organizations.slug }).returning({ id: S.organizations.id });
    const [org] = created ? [created] : await db.select({ id: S.organizations.id }).from(S.organizations).where(eq(S.organizations.slug, DEMO_ORG_SLUG)).limit(1);
    if (!org) throw new Error("Demo organization not available");
    organizationId = org.id;
    const [branch] = await db.select({ id: S.branches.id }).from(S.branches).where(and(eq(S.branches.organizationId, org.id), eq(S.branches.name, "New Cairo Branch"))).limit(1);
    if (branch) branchId = branch.id;
    else {
      const [createdBranch] = await db.insert(S.branches).values({ organizationId: org.id, name: "New Cairo Branch", city: "New Cairo" }).returning({ id: S.branches.id });
      branchId = createdBranch.id;
    }
  })) failed = true;

  if (process.env.CLINICPRO_SEED_DEMO_USERS !== "true") {
    if (failed) throw new Error("One or more seed steps failed");
    return;
  }
  const demoPassword = process.env.CLINICPRO_DEMO_PASSWORD;
  if (!demoPassword || demoPassword.length < 12) {
    console.error("[seed] demo users were requested but CLINICPRO_DEMO_PASSWORD is missing or too short");
    throw new Error("Demo seed configuration is incomplete");
  }

  const configuredAdminEmail = (process.env.SUPER_ADMIN_EMAIL || "").trim().toLowerCase();
  const configuredAdminPassword = process.env.SUPER_ADMIN_PASSWORD;
  if ((configuredAdminEmail && !configuredAdminPassword) || (!configuredAdminEmail && configuredAdminPassword)) {
    console.error("[seed] super-admin bootstrap requires both SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD");
    throw new Error("Super-admin seed configuration is incomplete");
  }
  if (configuredAdminEmail && (!configuredAdminEmail.includes("@") || !configuredAdminPassword || configuredAdminPassword.length < 12 || configuredAdminPassword.length > 128)) {
    console.error("[seed] super-admin seed configuration is invalid");
    throw new Error("Super-admin seed configuration is invalid");
  }

  const orgId = organizationId;
  const brId = branchId;
  if (!orgId || !brId) {
    if (failed) throw new Error("One or more seed steps failed");
    return;
  }

  if (!await seedStep("demo users", async () => {
    const demoUsers = [
      ...(configuredAdminEmail && configuredAdminPassword ? [{ email: configuredAdminEmail, fullName: "Platform Admin", role: "super_admin", membershipRole: null }] : []),
      { email: "doctor@demo.clinicpro.eg", fullName: "Dr. Salma El-Masry", role: "doctor", membershipRole: "doctor" },
      { email: "reception@demo.clinicpro.eg", fullName: "Reception Demo", role: "receptionist", membershipRole: "receptionist" },
      { email: "patient@demo.clinicpro.eg", fullName: "Ahmed Samy", role: "patient", membershipRole: null },
    ];
    const demoHash = await hashPassword(demoPassword);
    for (const demoUser of demoUsers) {
      const passwordHash = demoUser.role === "super_admin" ? await hashPassword(configuredAdminPassword as string) : demoHash;
      const [createdUser] = await db.insert(S.users).values({ email: demoUser.email, fullName: demoUser.fullName, role: demoUser.role, passwordHash })
        .onConflictDoNothing({ target: S.users.email }).returning({ id: S.users.id });
      const [existingUser] = createdUser ? [createdUser] : await db.select({ id: S.users.id }).from(S.users).where(eq(S.users.email, demoUser.email)).limit(1);
      if (!existingUser) continue;

      if (demoUser.membershipRole) {
        const [membership] = await db.select({ id: S.memberships.id }).from(S.memberships)
          .where(and(eq(S.memberships.userId, existingUser.id), eq(S.memberships.organizationId, orgId))).limit(1);
        if (!membership) await db.insert(S.memberships).values({ userId: existingUser.id, organizationId: orgId, branchId: brId, role: demoUser.membershipRole });
      }

      if (demoUser.role === "doctor") {
        const [doctor] = await db.select({ id: S.doctors.id }).from(S.doctors)
          .where(and(eq(S.doctors.organizationId, orgId), eq(S.doctors.userId, existingUser.id))).limit(1);
        if (!doctor) {
          await db.insert(S.doctors).values({
            organizationId: orgId,
            branchId: brId,
            userId: existingUser.id,
            fullName: demoUser.fullName,
            specialty: "Dentistry",
            consultationFeeEgp: "400",
          });
        }
      }
      if (demoUser.role === "patient") {
        await db.insert(S.patients).values({ organizationId: orgId, userId: existingUser.id, patientCode: `DEMO-${existingUser.id}`, fullName: demoUser.fullName, phone: "+201000000001", city: "Cairo" })
          .onConflictDoNothing();
      }
    }
  })) failed = true;

  if (failed) throw new Error("One or more seed steps failed");
}
