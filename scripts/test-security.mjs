import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
// Live HTTP checks complement the unit tests under src/lib.
async function testLiveHttpRoutes(baseUrl) {
  const protectedPages = [
    "/admin",
    "/admin/dashboard",
    "/admin/users",
    "/app",
    "/app/dashboard",
    "/app/patients",
    "/portal/dashboard",
    "/portal/appointments",
    "/onboarding",
  ];

  for (const path of protectedPages) {
    const res = await fetch(`${baseUrl}${path}`, { redirect: "manual" });
    assert.ok(
      res.status === 307 || res.status === 302,
      `Expected redirect for unauthenticated ${path}, got ${res.status}`,
    );
    const loc = res.headers.get("location") || "";
    assert.ok(loc.includes("/login"), `Expected redirect to /login for ${path}, got ${loc}`);
  }
  console.log(`PASS: All ${protectedPages.length} protected pages redirect unauthenticated users to /login`);

  const protectedApis = [
    ["GET", "/api/v1/patients"],
    ["POST", "/api/v1/patients"],
    ["GET", "/api/v1/doctors"],
    ["POST", "/api/v1/doctors"],
    ["GET", "/api/v1/appointments"],
    ["POST", "/api/v1/appointments"],
    ["GET", "/api/v1/invoices"],
    ["POST", "/api/v1/invoices"],
    ["POST", "/api/v1/plans"],
    ["GET", "/api/v1/contact"],
    ["GET", "/api/v1/demo"],
    ["GET", "/api/v1/support"],
  ];

  for (const [method, path] of protectedApis) {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: method === "POST"
        ? { "Content-Type": "application/json", Origin: baseUrl, "Sec-Fetch-Site": "same-origin" }
        : {},
      body: method === "POST" ? JSON.stringify({}) : undefined,
    });
    assert.equal(res.status, 401, `Expected 401 for unauthenticated ${method} ${path}, got ${res.status}`);
    const json = await res.json();
    assert.equal(json.ok, false);
  }
  console.log(`PASS: All ${protectedApis.length} protected API endpoints return 401 when unauthenticated`);

  // Verify GET /api/v1/auth/login is rejected (405 Method Not Allowed)
  const getLogin = await fetch(`${baseUrl}/api/v1/auth/login`);
  assert.equal(getLogin.status, 405, `Expected 405 for GET /api/v1/auth/login, got ${getLogin.status}`);

  if (process.env.TEST_ENABLE_DB_CHECKS === "true") {
    // These routes consume PostgreSQL-backed rate-limit counters. Enable only
    // when TEST_BASE_URL points to an isolated development database.
    const postJson = (path, body) => fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: baseUrl, "Sec-Fetch-Site": "same-origin" },
      body: JSON.stringify(body),
    });
    const badLogin = await postJson("/api/v1/auth/login", { email: "not-an-email", password: "" });
    assert.equal(badLogin.status, 400, `Expected 400 for invalid login payload, got ${badLogin.status}`);
    const badRegister = await postJson("/api/v1/auth/register", {});
    assert.equal(badRegister.status, 400, `Expected 400 for invalid registration, got ${badRegister.status}`);
    const badReset = await postJson("/api/v1/auth/reset", { token: "invalid", password: "short" });
    assert.equal(badReset.status, 400, `Expected 400 for invalid password reset, got ${badReset.status}`);

    const unknownLogin = await postJson("/api/v1/auth/login", {
      email: `missing-${randomUUID()}@example.invalid`,
      password: "deliberately-invalid-password",
    });
    assert.equal(unknownLogin.status, 401, `Expected 401 for unknown account, got ${unknownLogin.status}`);
    assert.equal((await unknownLogin.json()).error, "Invalid email or password");
  }

  const blockedOrigin = await fetch(`${baseUrl}/api/v1/auth/logout`, {
    method: "POST",
    headers: { Origin: "https://attacker.example", "Sec-Fetch-Site": "cross-site" },
  });
  assert.equal(blockedOrigin.status, 403, `Expected 403 for cross-origin logout, got ${blockedOrigin.status}`);

  // Verify logout clears cookie and returns 200
  const logoutRes = await fetch(`${baseUrl}/api/v1/auth/logout`, {
    method: "POST",
    headers: { Origin: baseUrl, "Sec-Fetch-Site": "same-origin" },
  });
  assert.equal(logoutRes.status, 200);
  const setCookie = logoutRes.headers.get("set-cookie") || "";
  assert.ok(setCookie.includes("clinicpro_session="), "Logout should clear clinicpro_session cookie");
  assert.ok(setCookie.toLowerCase().includes("httponly"), "Cookie must be HttpOnly");

  // Verify public pages still load (200)
  for (const pub of ["/login", "/portal", "/pricing"]) {
    const res = await fetch(`${baseUrl}${pub}`);
    assert.equal(res.status, 200, `Expected 200 for public page ${pub}, got ${res.status}`);
  }
  console.log("PASS: POST-only auth, protected routes, anti-CSRF, logout cookie & public routes");
}

async function main() {
  const baseUrl = process.env.TEST_BASE_URL;
  if (baseUrl) {
    await testLiveHttpRoutes(baseUrl);
  } else {
    throw new Error("Set TEST_BASE_URL to a running isolated ClinicPro instance.");
  }
}

main().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
