import assert from "node:assert/strict";
import test from "node:test";
import {
  requestUsesHttpsTransport,
  sameOriginMutationAllowed,
  sanitizeRedirectPath,
} from "./request-security";

test("HTTPS cookie transport follows the request scheme and trusted proxy", () => {
  const previousVercel = process.env.VERCEL;
  const previousTrustProxy = process.env.TRUST_PROXY;
  delete process.env.VERCEL;
  delete process.env.TRUST_PROXY;
  try {
    assert.equal(requestUsesHttpsTransport(new Request("https://clinic.example/api")), true);
    assert.equal(requestUsesHttpsTransport(new Request("http://172.23.109.112:3000/api", {
      headers: { "x-forwarded-proto": "https" },
    })), false);

    process.env.VERCEL = "1";
    assert.equal(requestUsesHttpsTransport(new Request("http://clinic.example/api", {
      headers: { "x-forwarded-proto": "https" },
    })), true);
    assert.equal(requestUsesHttpsTransport(new Request("http://clinic.example/api", {
      headers: { "x-forwarded-proto": "https,http" },
    })), false);
  } finally {
    if (previousVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previousVercel;
    if (previousTrustProxy === undefined) delete process.env.TRUST_PROXY;
    else process.env.TRUST_PROXY = previousTrustProxy;
  }
});

test("mutation origin checks allow same-origin and reject cross-origin requests", () => {
  assert.equal(sameOriginMutationAllowed(new Request("https://clinic.example/api", {
    method: "POST",
    headers: {
      origin: "https://clinic.example",
      host: "clinic.example",
      "sec-fetch-site": "same-origin",
    },
  })), true);
  assert.equal(sameOriginMutationAllowed(new Request("https://clinic.example/api", {
    method: "POST",
    headers: { origin: "https://attacker.example", "sec-fetch-site": "cross-site" },
  })), false);
  assert.equal(sameOriginMutationAllowed(new Request("https://clinic.example/api", {
    method: "POST",
    headers: { "sec-fetch-site": "same-origin" },
  })), true);
  assert.equal(sameOriginMutationAllowed(new Request("https://clinic.example/api", { method: "POST" })), false);

  assert.equal(sameOriginMutationAllowed(new Request("http://localhost:3000/api/v1/auth/login", {
    method: "POST",
    headers: {
      origin: "http://localhost:3000",
      host: "localhost:3000",
      "sec-fetch-site": "same-origin",
    },
  })), true);

  // WSL2 IP / local Host header matching when request.url is localhost
  assert.equal(sameOriginMutationAllowed(new Request("http://localhost:3000/api/v1/auth/login", {
    method: "POST",
    headers: {
      origin: "http://172.23.109.112:3000",
      host: "172.23.109.112:3000",
      "sec-fetch-site": "same-origin",
    },
  })), true);

  // Forwarded headers from an untrusted source cannot authorize another host.
  assert.equal(sameOriginMutationAllowed(new Request("http://localhost:3000/api/v1/auth/login", {
    method: "POST",
    headers: {
      origin: "https://attacker.example",
      host: "172.23.109.112:3000",
      "x-forwarded-host": "attacker.example",
      "x-forwarded-proto": "https",
    },
  })), false);

  // Even in a trusted proxy environment, X-Forwarded-Host cannot select a host.
  const prevVercel = process.env.VERCEL;
  process.env.VERCEL = "1";
  try {
    assert.equal(sameOriginMutationAllowed(new Request("http://localhost:3000/api/v1/auth/login", {
      method: "POST",
      headers: {
        origin: "https://attacker.example",
        host: "clinic.example",
        "x-forwarded-host": "attacker.example",
        "x-forwarded-proto": "https",
      },
    })), false);

    // Trusted Vercel HTTPS proxy terminating TLS to internal HTTP request.url.
    assert.equal(sameOriginMutationAllowed(new Request("http://clinic.example/api/v1/auth/login", {
      method: "POST",
      headers: {
        origin: "https://clinic.example",
        host: "clinic.example",
        "x-forwarded-host": "clinic.example",
        "x-forwarded-proto": "https",
      },
    })), true);

    assert.equal(sameOriginMutationAllowed(new Request("http://clinic.example/api/v1/auth/login", {
      method: "POST",
      headers: {
        origin: "https://clinic.example",
        host: "clinic.example:443",
        "x-forwarded-proto": "https",
      },
    })), true);

    assert.equal(sameOriginMutationAllowed(new Request("https://clinic.example/api/v1/auth/login", {
      method: "POST",
      headers: {
        origin: "https://clinic.example",
        host: "clinic.example",
      },
    })), true);
  } finally {
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
  }
});

test("redirect targets stay on the current origin", () => {
  assert.equal(sanitizeRedirectPath("/app/dashboard"), "/app/dashboard");
  assert.equal(sanitizeRedirectPath("//attacker.example"), "/app/dashboard");
  assert.equal(sanitizeRedirectPath("/\\attacker.example"), "/app/dashboard");
  assert.equal(sanitizeRedirectPath("https://attacker.example"), "/app/dashboard");
});
