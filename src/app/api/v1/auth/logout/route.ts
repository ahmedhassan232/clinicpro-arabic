import { destroySession, sameOriginMutationAllowed } from "@/lib/auth";

export async function POST(req: Request) {
  if (!sameOriginMutationAllowed(req)) {
    return Response.json({ ok: false, error: "مصدر الطلب غير مسموح به" }, { status: 403 });
  }
  try {
    await destroySession(req);
    return Response.json({ ok: true, redirect: "/login" }, { status: 200 });
  } catch {
    return Response.json(
      { ok: false, error: "تعذر تسجيل الخروج" },
      { status: 500 },
    );
  }
}
