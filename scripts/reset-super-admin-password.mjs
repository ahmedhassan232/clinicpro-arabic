import "dotenv/config";
import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";
import { Pool } from "pg";

const email = "admin@clinicpro.eg";

async function main() {
  const password = process.env.SUPER_ADMIN_PASSWORD;

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing");
  }

  if (!password || password.length < 12 || password.length > 128) {
    throw new Error("Password must be 12-128 characters");
  }

  const digest = createHash("sha256").update(password, "utf8").digest("hex");
  const passwordHash =
    "$clinicpro-bcrypt-sha256$" + await bcrypt.hash(digest, 12);

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `UPDATE users
       SET password_hash = $1,
           is_active = true,
           updated_at = NOW()
       WHERE email = $2 AND role = 'super_admin'
       RETURNING id, email, role`,
      [passwordHash, email],
    );

    if (result.rowCount !== 1) {
      throw new Error("Expected exactly one existing super admin");
    }

    await client.query(
      `DELETE FROM sessions WHERE user_id = $1`,
      [result.rows[0].id],
    );

    await client.query("COMMIT");

    console.log("Super Admin password updated successfully.");
    console.log("Email:", result.rows[0].email);
    console.log("Role:", result.rows[0].role);
    console.log("Old sessions revoked.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Password reset failed:", error.message);
  process.exit(1);
});
