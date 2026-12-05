import {
  pgTable, serial, varchar, text, timestamp, integer, boolean,
  decimal, jsonb, date, index, uniqueIndex,
} from "drizzle-orm/pg-core";

// ── Identity & Tenancy ──
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 32 }),
  passwordHash: text("password_hash").notNull(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  avatarUrl: text("avatar_url"),
  role: varchar("role", { length: 64 }).notNull().default("patient"),
  locale: varchar("locale", { length: 8 }).notNull().default("en"),
  isActive: boolean("is_active").notNull().default(true),
  emailVerifiedAt: timestamp("email_verified_at"),
  phoneVerifiedAt: timestamp("phone_verified_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const organizations = pgTable("organizations", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 128 }).notNull().unique(),
  type: varchar("type", { length: 64 }).notNull().default("clinic"),
  country: varchar("country", { length: 64 }).notNull().default("Egypt"),
  city: varchar("city", { length: 128 }),
  phone: varchar("phone", { length: 32 }),
  email: varchar("email", { length: 255 }),
  logoUrl: text("logo_url"),
  primaryColor: varchar("primary_color", { length: 16 }).default("#0a53e8"),
  timezone: varchar("timezone", { length: 64 }).notNull().default("Africa/Cairo"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const memberships = pgTable("memberships", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  organizationId: integer("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 64 }).notNull().default("staff"),
  branchId: integer("branch_id"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("memberships_org_idx").on(t.organizationId), index("memberships_user_idx").on(t.userId)]);

export const roles = pgTable("roles", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 128 }).notNull(),
  scope: varchar("scope", { length: 32 }).notNull().default("org"),
  description: text("description"),
});

export const permissions = pgTable("permissions", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 128 }).notNull().unique(),
  name: varchar("name", { length: 128 }).notNull(),
  module: varchar("module", { length: 64 }).notNull(),
});

export const rolePermissions = pgTable("role_permissions", {
  id: serial("id").primaryKey(),
  roleId: integer("role_id").notNull().references(() => roles.id),
  permissionId: integer("permission_id").notNull().references(() => permissions.id),
});

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 128 }).notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("sessions_user_idx").on(t.userId), index("sessions_expires_idx").on(t.expiresAt)]);

export const rateLimits = pgTable("rate_limits", {
  keyHash: varchar("key_hash", { length: 64 }).primaryKey(),
  count: integer("count").notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
}, (t) => [index("rate_limits_reset_at_idx").on(t.resetAt)]);

export const verificationTokens = pgTable("verification_tokens", {
  id: serial("id").primaryKey(),
  identifier: varchar("identifier", { length: 255 }).notNull(),
  token: varchar("token", { length: 128 }).notNull(),
  type: varchar("type", { length: 32 }).notNull().default("otp"),
  expiresAt: timestamp("expires_at").notNull(),
  consumedAt: timestamp("consumed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("vt_identifier_idx").on(t.identifier), index("vt_token_idx").on(t.token)]);

// ── Structure ──
export const clinics = pgTable("clinics", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 128 }).notNull(),
  address: text("address"),
  city: varchar("city", { length: 128 }),
  phone: varchar("phone", { length: 32 }),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const branches = pgTable("branches", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  clinicId: integer("clinic_id").references(() => clinics.id),
  name: varchar("name", { length: 255 }).notNull(),
  city: varchar("city", { length: 128 }),
  address: text("address"),
  phone: varchar("phone", { length: 32 }),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const departments = pgTable("departments", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  branchId: integer("branch_id").references(() => branches.id),
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const specialties = pgTable("specialties", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 128 }).notNull().unique(),
  nameEn: varchar("name_en", { length: 255 }).notNull(),
  nameAr: varchar("name_ar", { length: 255 }).notNull(),
  descriptionEn: text("description_en"),
  descriptionAr: text("description_ar"),
  icon: varchar("icon", { length: 64 }).default("Stethoscope"),
  color: varchar("color", { length: 16 }).default("#0a53e8"),
  isActive: boolean("is_active").notNull().default(true),
});

// ── SaaS ──
export const plans = pgTable("plans", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 128 }).notNull(),
  description: text("description"),
  priceMonthlyEgp: decimal("price_monthly_egp", { precision: 12, scale: 2 }).notNull().default("0"),
  priceAnnualEgp: decimal("price_annual_egp", { precision: 12, scale: 2 }).notNull().default("0"),
  maxDoctors: integer("max_doctors").notNull().default(5),
  maxBranches: integer("max_branches").notNull().default(1),
  maxEmployees: integer("max_employees").notNull().default(10),
  maxPatients: integer("max_patients").notNull().default(1000),
  features: jsonb("features").notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  planId: integer("plan_id").notNull().references(() => plans.id),
  status: varchar("status", { length: 32 }).notNull().default("trial"),
  billingCycle: varchar("billing_cycle", { length: 16 }).notNull().default("monthly"),
  trialEndsAt: timestamp("trial_ends_at"),
  currentPeriodStart: timestamp("current_period_start").notNull().defaultNow(),
  currentPeriodEnd: timestamp("current_period_end"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const coupons = pgTable("coupons", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 64 }).notNull().unique(),
  percentOff: integer("percent_off").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  expiresAt: timestamp("expires_at"),
});

export const platformInvoices = pgTable("platform_invoices", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  subscriptionId: integer("subscription_id").references(() => subscriptions.id),
  amountEgp: decimal("amount_egp", { precision: 12, scale: 2 }).notNull(),
  status: varchar("status", { length: 32 }).notNull().default("pending"),
  dueAt: timestamp("due_at"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").references(() => organizations.id),
  invoiceId: integer("invoice_id").references(() => platformInvoices.id),
  provider: varchar("provider", { length: 64 }).notNull().default("paymob"),
  providerRef: varchar("provider_ref", { length: 255 }),
  amountEgp: decimal("amount_egp", { precision: 12, scale: 2 }).notNull(),
  status: varchar("status", { length: 32 }).notNull().default("pending"),
  idempotencyKey: varchar("idempotency_key", { length: 128 }).unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Healthcare ──
export const doctors = pgTable("doctors", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  branchId: integer("branch_id").references(() => branches.id),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  specialtyId: integer("specialty_id").references(() => specialties.id),
  specialty: varchar("specialty", { length: 128 }),
  licenseNo: varchar("license_no", { length: 64 }),
  phone: varchar("phone", { length: 32 }),
  email: varchar("email", { length: 255 }),
  avatarUrl: text("avatar_url"),
  bio: text("bio"),
  consultationFeeEgp: decimal("consultation_fee_egp", { precision: 12, scale: 2 }).default("0"),
  appointmentMinutes: integer("appointment_minutes").notNull().default(20),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("4.80"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("doctors_org_idx").on(t.organizationId), index("doctors_user_idx").on(t.userId)]);

export const patients = pgTable("patients", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  branchId: integer("branch_id").references(() => branches.id),
  userId: integer("user_id").references(() => users.id),
  patientCode: varchar("patient_code", { length: 32 }).notNull(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  gender: varchar("gender", { length: 16 }),
  birthDate: date("birth_date"),
  phone: varchar("phone", { length: 32 }),
  email: varchar("email", { length: 255 }),
  city: varchar("city", { length: 128 }),
  address: text("address"),
  bloodType: varchar("blood_type", { length: 8 }),
  allergies: text("allergies"),
  chronicConditions: text("chronic_conditions"),
  insurancePolicy: varchar("insurance_policy", { length: 128 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("patients_org_idx").on(t.organizationId), index("patients_branch_idx").on(t.organizationId, t.branchId), index("patients_user_idx").on(t.userId), uniqueIndex("patients_code_org").on(t.organizationId, t.patientCode)]);

export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  branchId: integer("branch_id").references(() => branches.id),
  doctorId: integer("doctor_id").notNull().references(() => doctors.id),
  patientId: integer("patient_id").notNull().references(() => patients.id),
  startsAt: timestamp("starts_at").notNull(),
  endsAt: timestamp("ends_at").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("pending"),
  type: varchar("type", { length: 32 }).notNull().default("visit"),
  notes: text("notes"),
  feeEgp: decimal("fee_egp", { precision: 12, scale: 2 }).default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("appt_org_idx").on(t.organizationId), index("appt_doc_idx").on(t.doctorId), index("appt_time_idx").on(t.startsAt)]);

export const encounters = pgTable("encounters", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  appointmentId: integer("appointment_id").references(() => appointments.id),
  doctorId: integer("doctor_id").notNull().references(() => doctors.id),
  patientId: integer("patient_id").notNull().references(() => patients.id),
  chiefComplaint: text("chief_complaint"),
  history: text("history"),
  examination: text("examination"),
  vitals: jsonb("vitals").notNull().default({}),
  diagnosis: text("diagnosis"),
  diagnosisCode: varchar("diagnosis_code", { length: 32 }),
  treatmentPlan: text("treatment_plan"),
  notes: text("notes"),
  status: varchar("status", { length: 32 }).notNull().default("open"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const prescriptions = pgTable("prescriptions", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  encounterId: integer("encounter_id").references(() => encounters.id),
  doctorId: integer("doctor_id").notNull().references(() => doctors.id),
  patientId: integer("patient_id").notNull().references(() => patients.id),
  items: jsonb("items").notNull().default([]),
  instructions: text("instructions"),
  status: varchar("status", { length: 32 }).notNull().default("active"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const labTests = pgTable("lab_tests", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").references(() => organizations.id),
  code: varchar("code", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  priceEgp: decimal("price_egp", { precision: 12, scale: 2 }).default("0"),
  isActive: boolean("is_active").notNull().default(true),
});

export const labRequests = pgTable("lab_requests", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  doctorId: integer("doctor_id").references(() => doctors.id),
  patientId: integer("patient_id").notNull().references(() => patients.id),
  encounterId: integer("encounter_id").references(() => encounters.id),
  tests: jsonb("tests").notNull().default([]),
  status: varchar("status", { length: 32 }).notNull().default("requested"),
  result: text("result"),
  verifiedBy: varchar("verified_by", { length: 255 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const radiologyRequests = pgTable("radiology_requests", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  doctorId: integer("doctor_id").references(() => doctors.id),
  patientId: integer("patient_id").notNull().references(() => patients.id),
  modality: varchar("modality", { length: 64 }).notNull().default("X-Ray"),
  bodyPart: varchar("body_part", { length: 128 }),
  status: varchar("status", { length: 32 }).notNull().default("requested"),
  report: text("report"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Operations ──
export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 128 }),
  priceEgp: decimal("price_egp", { precision: 12, scale: 2 }).notNull().default("0"),
  durationMinutes: integer("duration_minutes").notNull().default(20),
  isActive: boolean("is_active").notNull().default(true),
});

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  branchId: integer("branch_id").references(() => branches.id),
  patientId: integer("patient_id").references(() => patients.id),
  number: varchar("number", { length: 64 }).notNull(),
  items: jsonb("items").notNull().default([]),
  subtotalEgp: decimal("subtotal_egp", { precision: 12, scale: 2 }).notNull().default("0"),
  discountEgp: decimal("discount_egp", { precision: 12, scale: 2 }).notNull().default("0"),
  totalEgp: decimal("total_egp", { precision: 12, scale: 2 }).notNull().default("0"),
  paidEgp: decimal("paid_egp", { precision: 12, scale: 2 }).notNull().default("0"),
  status: varchar("status", { length: 32 }).notNull().default("unpaid"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => [index("invoices_org_idx").on(t.organizationId), index("invoices_patient_idx").on(t.patientId)]);

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  invoiceId: integer("invoice_id").references(() => invoices.id),
  type: varchar("type", { length: 32 }).notNull().default("payment"),
  method: varchar("method", { length: 32 }).notNull().default("cash"),
  amountEgp: decimal("amount_egp", { precision: 12, scale: 2 }).notNull(),
  reference: varchar("reference", { length: 128 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  branchId: integer("branch_id").references(() => branches.id),
  category: varchar("category", { length: 128 }).notNull(),
  description: text("description"),
  amountEgp: decimal("amount_egp", { precision: 12, scale: 2 }).notNull(),
  spentAt: timestamp("spent_at").notNull().defaultNow(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  sku: varchar("sku", { length: 64 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 128 }),
  stockQty: integer("stock_qty").notNull().default(0),
  minQty: integer("min_qty").notNull().default(5),
  priceEgp: decimal("price_egp", { precision: 12, scale: 2 }).default("0"),
  expiryDate: date("expiry_date"),
});

export const insuranceCompanies = pgTable("insurance_companies", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 32 }),
  email: varchar("email", { length: 255 }),
  isActive: boolean("is_active").notNull().default(true),
});

export const insuranceClaims = pgTable("insurance_claims", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizations.id),
  patientId: integer("patient_id").references(() => patients.id),
  companyId: integer("company_id").references(() => insuranceCompanies.id),
  invoiceId: integer("invoice_id").references(() => invoices.id),
  amountEgp: decimal("amount_egp", { precision: 12, scale: 2 }).notNull(),
  status: varchar("status", { length: 32 }).notNull().default("submitted"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ── Comms & CMS ──
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  organizationId: integer("organization_id").references(() => organizations.id),
  channel: varchar("channel", { length: 32 }).notNull().default("inapp"),
  title: varchar("title", { length: 255 }).notNull(),
  body: text("body"),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const supportTickets = pgTable("support_tickets", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").references(() => organizations.id),
  userId: integer("user_id").references(() => users.id),
  subject: varchar("subject", { length: 255 }).notNull(),
  message: text("message").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("open"),
  priority: varchar("priority", { length: 32 }).notNull().default("normal"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 32 }),
  subject: varchar("subject", { length: 255 }),
  message: text("message").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("new"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const demoRequests = pgTable("demo_requests", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  clinicName: varchar("clinic_name", { length: 255 }),
  specialty: varchar("specialty", { length: 128 }),
  doctorsCount: varchar("doctors_count", { length: 32 }),
  message: text("message"),
  status: varchar("status", { length: 32 }).notNull().default("new"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const blogPosts = pgTable("blog_posts", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 500 }).notNull(),
  excerpt: text("excerpt"),
  content: text("content").notNull(),
  coverUrl: text("cover_url"),
  author: varchar("author", { length: 255 }).notNull().default("فريق كلينيك برو"),
  tags: jsonb("tags").notNull().default([]),
  status: varchar("status", { length: 32 }).notNull().default("published"),
  publishedAt: timestamp("published_at").notNull().defaultNow(),
});

export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  role: varchar("role", { length: 255 }),
  clinic: varchar("clinic", { length: 255 }),
  quote: text("quote").notNull(),
  rating: integer("rating").notNull().default(5),
  avatarUrl: text("avatar_url"),
  isFeatured: boolean("is_featured").notNull().default(false),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").references(() => organizations.id),
  userId: integer("user_id").references(() => users.id),
  action: varchar("action", { length: 128 }).notNull(),
  entity: varchar("entity", { length: 64 }),
  entityId: varchar("entity_id", { length: 64 }),
  metadata: jsonb("metadata").notNull().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const systemSettings = pgTable("system_settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 128 }).notNull().unique(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
