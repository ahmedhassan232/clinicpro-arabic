import assert from "node:assert/strict";
import test from "node:test";
import { hashSessionToken } from "./session-token";

test("session token digests are deterministic and do not store the raw token", () => {
  const token = "a".repeat(64);
  const digest = hashSessionToken(token);
  assert.equal(digest.length, 64);
  assert.match(digest, /^[a-f0-9]{64}$/);
  assert.notEqual(digest, token);
  assert.equal(hashSessionToken(token), digest);
});
