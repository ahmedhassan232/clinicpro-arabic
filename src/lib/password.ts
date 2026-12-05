import bcrypt from "bcryptjs";
import { createHash, timingSafeEqual } from "node:crypto";

const BCRYPT_COST = 12;
const BCRYPT_SHA256_PREFIX = "$clinicpro-bcrypt-sha256$";
const LEGACY_PREFIX = "clinicpro$";

export async function hashPassword(password: string): Promise<string> {
  const digest = createHash("sha256").update(password, "utf8").digest("hex");
  return BCRYPT_SHA256_PREFIX + await bcrypt.hash(digest, BCRYPT_COST);
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<{ valid: boolean; needsRehash: boolean }> {
  if (!password || !storedHash) return { valid: false, needsRehash: false };

  if (storedHash.startsWith(BCRYPT_SHA256_PREFIX)) {
    try {
      const digest = createHash("sha256").update(password, "utf8").digest("hex");
      return {
        valid: await bcrypt.compare(digest, storedHash.slice(BCRYPT_SHA256_PREFIX.length)),
        needsRehash: false,
      };
    } catch {
      return { valid: false, needsRehash: false };
    }
  }

  if (/^\$2[aby]\$\d\d\$/.test(storedHash)) {
    try {
      const valid = await bcrypt.compare(password, storedHash);
      return { valid, needsRehash: valid };
    } catch {
      return { valid: false, needsRehash: false };
    }
  }

  if (/^[a-f\d]{64}$/i.test(storedHash)) {
    const computed = createHash("sha256").update(LEGACY_PREFIX + password).digest();
    const expected = Buffer.from(storedHash, "hex");
    const valid = computed.length === expected.length && timingSafeEqual(computed, expected);
    return { valid, needsRehash: valid };
  }

  return { valid: false, needsRehash: false };
}
