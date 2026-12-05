import assert from "node:assert/strict";
import test from "node:test";
import { getClientIp, hashRateLimitKey } from "./rate-limit-key.ts";

test("rate-limit identifiers are keyed digests, not stored raw values", () => {
  const identifier = "login:acct:alice@example.test";
  const digest = hashRateLimitKey(identifier, "a-secure-test-secret-with-at-least-32-chars");

  assert.match(digest, /^[a-f0-9]{64}$/);
  assert.notEqual(digest, identifier);
  assert.equal(hashRateLimitKey(identifier, "a-secure-test-secret-with-at-least-32-chars"), digest);
  assert.notEqual(hashRateLimitKey(identifier, "another-secure-test-secret-with-32-chars"), digest);
  assert.throws(() => hashRateLimitKey(identifier, "too-short"), /at least 32 characters/);
});

test("rate limiter prefers trusted reverse-proxy client IP metadata", () => {
  assert.equal(getClientIp(new Request("https://clinic.example", {
    headers: {
      "x-real-ip": "203.0.113.8",
      "x-forwarded-for": "198.51.100.10, 203.0.113.1",
    },
  })), "203.0.113.8");
  assert.equal(getClientIp(new Request("https://clinic.example", {
    headers: { "x-forwarded-for": "198.51.100.10, 203.0.113.1" },
  })), "198.51.100.10");
});
