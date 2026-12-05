function isTrustedProxyEnvironment(): boolean {
  return process.env.VERCEL === "1" || process.env.TRUST_PROXY === "true";
}

export function requestUsesHttpsTransport(request: Request): boolean {
  try {
    const protocol = new URL(request.url).protocol;
    if (protocol === "https:") return true;
    if (protocol !== "http:" || !isTrustedProxyEnvironment()) return false;

    return request.headers.get("x-forwarded-proto")?.trim().toLowerCase() === "https";
  } catch {
    return false;
  }
}

export function sameOriginMutationAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");

  // Reject explicitly cross-site browser mutations.
  if (fetchSite === "cross-site") return false;

  if (!origin) {
    return fetchSite === "same-origin";
  }

  try {
    const originUrl = new URL(origin);
    if (originUrl.protocol !== "http:" && originUrl.protocol !== "https:") {
      return false;
    }
    if (
      originUrl.username ||
      originUrl.password ||
      originUrl.pathname !== "/" ||
      originUrl.search ||
      originUrl.hash
    ) {
      return false;
    }

    const requestUrl = new URL(request.url);
    if (requestUrl.protocol !== "http:" && requestUrl.protocol !== "https:") {
      return false;
    }

    // Compare Origin with the authority received by this request. In local
    // WSL development, request.url may say localhost while Host contains the IP.
    const hostHeader = request.headers.get("host")?.trim();
    if (!hostHeader || hostHeader.includes(",")) return false;

    const hostUrl = new URL(`${originUrl.protocol}//${hostHeader}`);
    if (
      hostUrl.username ||
      hostUrl.password ||
      hostUrl.pathname !== "/" ||
      hostUrl.search ||
      hostUrl.hash ||
      originUrl.host.toLowerCase() !== hostUrl.host.toLowerCase()
    ) {
      return false;
    }

    if (originUrl.protocol === requestUrl.protocol) return true;

    // A configured trusted proxy may terminate public HTTPS before forwarding
    // over HTTP. X-Forwarded-Host is never used to select the allowed host.
    if (
      isTrustedProxyEnvironment() &&
      requestUrl.protocol === "http:" &&
      originUrl.protocol === "https:"
    ) {
      const forwardedProto = request.headers.get("x-forwarded-proto")?.trim().toLowerCase();
      return forwardedProto === "https";
    }

    return false;
  } catch {
    return false;
  }
}

export function sanitizeRedirectPath(
  nextPath: string | null | undefined,
  fallback = "/app/dashboard",
): string {
  if (!nextPath || typeof nextPath !== "string") return fallback;

  const trimmed = nextPath.trim();

  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\")
  ) {
    return fallback;
  }

  return trimmed;
}
