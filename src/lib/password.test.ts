import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import bcrypt from "bcryptjs";
import { hashPassword, verifyPassword } from "./password.ts";

test("new password hashes verify and use independent salts", async () => {
  const password = "secure test password 2026";
  const firstHash = await hashPassword(password);
  const secondHash = await hashPassword(password);

  assert.notEqual(firstHash, secondHash);
  assert.deepEqual(await verifyPassword(password, firstHash), { valid: true, needsRehash: false });
  assert.deepEqual(await verifyPassword("not the password", firstHash), { valid: false, needsRehash: false });
});

test("legacy SHA-256 hashes verify once and request rehashing", async () => {
  const password = "legacy password";
  const oldHash = createHash("sha256").update(`clinicpro$${password}`).digest("hex");

  assert.deepEqual(await verifyPassword(password, oldHash), { valid: true, needsRehash: true });
  assert.deepEqual(await verifyPassword("wrong password", oldHash), { valid: false, needsRehash: false });
});

test("existing raw bcrypt hashes remain verifiable", async () => {
  const password = "existing bcrypt password";
  const oldBcryptHash = await bcrypt.hash(password, 10);

  assert.deepEqual(await verifyPassword(password, oldBcryptHash), { valid: true, needsRehash: true });
});

test("pre-hashing supports long and multibyte passwords without bcrypt truncation", async () => {
  const password = "🔐".repeat(40);
  const hash = await hashPassword(password);
  assert.equal((await verifyPassword(password, hash)).valid, true);
  assert.equal((await verifyPassword(`${password}!`, hash)).valid, false);
});
