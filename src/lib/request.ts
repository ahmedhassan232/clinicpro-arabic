export async function readRequestData(request: Request): Promise<Record<string, unknown> | null> {
  const contentType = request.headers.get("content-type") || "";
  try {
    if (contentType.includes("application/json")) {
      const body: unknown = await request.json();
      return typeof body === "object" && body !== null && !Array.isArray(body)
        ? body as Record<string, unknown>
        : null;
    }
    if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
      return Object.fromEntries((await request.formData()).entries());
    }
    return null;
  } catch {
    return null;
  }
}
