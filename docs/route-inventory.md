# ClinicPro route inventory and redesign checklist

This inventory records the App Router surface found under `src/app`. Shared design work is applied through the root stylesheet and role-specific shell components; the route handlers remain API endpoints rather than landing pages.

## Public website

- [x] `/` — homepage, product preview, specialties, solutions, pricing, workflow, testimonials and FAQ
- [x] `/about`, `/contact`, `/book-demo`, `/careers`, `/partners`
- [x] `/product` and `/product/[slug]` — 17 catalog pages: `clinic-management`, `appointment-management`, `patient-management`, `electronic-medical-records`, `doctor-management`, `multi-branch-management`, `financial-management`, `inventory-management`, `laboratory-management`, `pharmacy-management`, `prescriptions`, `reports-analytics`, `patient-portal`, `online-booking`, `notifications`, `insurance-management`, `telemedicine`
- [x] `/specialties` and `/specialties/[slug]` — 29 catalog pages: `general-medicine`, `dentistry`, `dermatology`, `cardiology`, `ophthalmology`, `pediatrics`, `gynecology`, `orthopedics`, `neurology`, `psychiatry`, `urology`, `ent`, `internal-medicine`, `surgery`, `physiotherapy`, `nutrition`, `radiology`, `laboratory`, `oncology`, `pulmonology`, `gastroenterology`, `endocrinology`, `nephrology`, `rheumatology`, `emergency-medicine`, `anesthesiology`, `family-medicine`, `vascular-surgery`, `plastic-surgery`
- [x] `/solutions` and `/solutions/[slug]` — 10 catalog pages: `solo-doctors`, `private-clinics`, `medical-centers`, `multi-specialty-centers`, `hospitals`, `dental-clinics`, `dermatology-clinics`, `physiotherapy-centers`, `laboratories`, `medical-groups`
- [x] `/pricing`, `/pricing/compare`, `/pricing/faq`
- [x] `/faq`, `/blog`, `/blog/[slug]` — 6 articles: `reduce-no-shows-egypt`, `dental-clinic-pricing-packages`, `emr-in-90-seconds`, `cash-shift-reconciliation`, `telemedicine-followups`, `multi-branch-expansion`
- [x] `/case-studies`, `/case-studies/[slug]` — `cairo-smile-dental`, `nile-derma-center`, `family-care-maadi`
- [x] `/integrations`, `/security`, `/privacy`, `/terms`, `/refund-policy`, `/support`, `/help-center`
- [x] `/download`, `/download/doctor`, `/download/patient`

## Authentication and onboarding

- [x] `/login`, `/register`, `/register/clinic`, `/register/doctor`, `/register/patient`
- [x] `/forgot-password`, `/reset-password`, `/verify-email`, `/verify-phone`, `/verify-otp`, `/onboarding`

## Clinic application

- [x] `/app` (redirect), `/app/dashboard`
- [x] `/app/[section]` — 28 sections: `patients`, `appointments`, `calendar`, `doctors`, `employees`, `encounters`, `medical-records`, `prescriptions`, `laboratory`, `radiology`, `services`, `inventory`, `pharmacy`, `invoices`, `payments`, `expenses`, `accounts`, `reports`, `notifications`, `insurance`, `branches`, `departments`, `settings`, `profile`, `audit-logs`, `subscription`, `clinic`, `roles`
- [x] Clinic shell now includes a compact horizontal mobile nav with direct section links.

## Patient portal

- [x] `/portal` — patient facing introduction
- [x] `/portal/[section]` — 13 sections: `dashboard`, `appointments`, `book`, `doctors`, `prescriptions`, `results`, `medical-history`, `invoices`, `payments`, `documents`, `notifications`, `profile`, `settings`
- [x] Portal navigation uses patient routes and labels rather than clinic staff links.

## Super Admin

- [x] `/admin` (redirect), `/admin/dashboard`
- [x] `/admin/[section]` — 31 sections: `organizations`, `clinics`, `branches`, `users`, `doctors`, `patients`, `subscriptions`, `plans`, `payments`, `invoices`, `transactions`, `commissions`, `coupons`, `specialties`, `features`, `roles`, `permissions`, `support`, `tickets`, `notifications`, `announcements`, `blog`, `testimonials`, `landing-pages`, `contact-messages`, `demo-requests`, `audit-logs`, `system-settings`, `integrations`, `security`, `reports`
- [x] Admin shell exposes the same role-specific navigation on narrow screens.

## API and metadata routes

- [x] `/api/docs`, `/api/health`
- [x] `/api/v1/appointments`, `/api/v1/auth/login`, `/api/v1/auth/register`, `/api/v1/contact`, `/api/v1/demo`, `/api/v1/doctors`, `/api/v1/invoices`, `/api/v1/patients`, `/api/v1/plans`, `/api/v1/support`
- [x] `/robots.txt`, `/sitemap.xml`

## Design and verification status

- [x] Shared premium blue/teal tokens, typography, surfaces, buttons, form focus states, motion preferences, responsive spacing, and RTL-safe layout styles.
- [x] Public nav, page headers, admin panels, clinic KPI cards, tables, and mobile clinic/admin navigation updated.
- [x] TypeScript check passed.
- [x] ESLint passed with six existing warnings (three raw image warnings and three client-side redirect warnings).
- [x] Production build passed with a temporary local-format `DATABASE_URL`; no database service was contacted during build.
- [x] HTTP smoke check passed for 179 distinct page routes (all discovered static pages, catalog slugs, and section keys): 0 responses at or above 400.
- [ ] External database-backed auth, CRUD, and permission checks require a configured PostgreSQL instance.
