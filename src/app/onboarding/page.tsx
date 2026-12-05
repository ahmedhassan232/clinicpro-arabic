import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { CLINIC_ADMIN_ROLES, requireOrgContext } from "@/lib/rbac";
import { ForbiddenView } from "@/components/forbidden";
import { SiteHeader } from "@/components/site";
import { Eyebrow } from "@/components/landing";

export const dynamic = "force-dynamic";
export const metadata = { title: "تهيئة العيادة — كلينيك برو" };

const STEPS = [
  ["بيانات المؤسسة", "الاسم والمدينة وتوقيت القاهرة — تم إعدادها عند التسجيل.", "/app/dashboard", true],
  ["الفرع الأول", "العنوان ورقم الهاتف ومواعيد العمل.", "/app/branches", false],
  ["الأطباء والفريق", "دعوة الأطباء والموظفين مع تحديد الأدوار والصلاحيات.", "/app/doctors", false],
  ["الخدمات والأسعار", "إضافة الكشوفات والإجراءات الطبية بالجنيه المصري.", "/app/services", false],
  ["بدء التشغيل", "تفعيل الحجز الإلكتروني والتذكيرات التلقائية.", "/app/calendar", false],
];

export default async function Onboarding() {
  const auth = await requireOrgContext(CLINIC_ADMIN_ROLES);
  if (!auth.ok) {
    if (auth.status === 401) {
      redirect("/login?next=/onboarding");
    }
    const user = await currentUser();
    return (
      <ForbiddenView
        role={user?.role}
        title="٤٠٣ — صلاحية مالك العيادة مطلوبة"
        message={auth.error}
      />
    );
  }

  return (
    <div>
      <SiteHeader />
      <section className="hero-glow py-12">
        <div className="container-x max-w-3xl">
          <Eyebrow>إعداد موجه · نحو ١٥ دقيقة</Eyebrow>
          <h1 className="mt-4 text-4xl font-black">
            هيا نطلق عيادتك. <span className="text-gradient">خطوة بخطوة.</span>
          </h1>
          <div className="mt-6 overflow-hidden rounded-[1.6rem] border bg-white shadow-lg">
            <div className="h-2 bg-slate-100">
              <div className="h-full w-1/5 bg-gradient-to-r from-blue-600 to-teal-400" />
            </div>
            <div className="grid gap-3 p-6">
              {STEPS.map(([t, d, h, done]: any, i: number) => (
                <div key={t} className="flex items-center gap-4 rounded-2xl border p-4">
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-2xl font-black ${done ? "bg-emerald-500 text-white" : "bg-slate-100"}`}
                  >
                    {done ? "✓" : new Intl.NumberFormat("ar-EG").format(i + 1)}
                  </span>
                  <div>
                    <p className="font-extrabold">{t}</p>
                    <p className="text-sm text-slate-500">{d}</p>
                  </div>
                  <Link
                    href={h}
                    className="ms-auto rounded-xl bg-slate-900 px-4 py-2 text-xs font-extrabold text-white"
                  >
                    {done ? "مكتمل" : "ابدأ ←"}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
