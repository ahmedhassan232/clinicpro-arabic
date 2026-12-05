import "dotenv/config";
import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";
import { Pool } from "pg";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  const email = (process.env.SUPER_ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD || "";
  const fullName = (process.env.SUPER_ADMIN_NAME || "Platform Admin").trim();

  if (!databaseUrl) {
    console.error("Error: DATABASE_URL is required.");
    process.exit(1);
  }
  if (!email || !email.includes("@")) {
    console.error("Error: Valid SUPER_ADMIN_EMAIL is required.");
    process.exit(1);
  }
  if (password.length < 12 || password.length > 128) {
    throw new Error("SUPER_ADMIN_PASSWORD must be 12-128 characters.");
  }

  const pool = new Pool({ connectionString: databaseUrl });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", ["clinicpro-super-admin-bootstrap"]);
    const existing = await client.query(
      "SELECT id, role FROM users WHERE email = $1 OR role = 'super_admin' LIMIT 1",
      [email],
    );
    if (existing.rows.length > 0) {
      throw new Error("The email already exists or a platform super admin is already configured.");
    }

    const digest = createHash("sha256").update(password, "utf8").digest("hex");
    const passwordHash = `$clinicpro-bcrypt-sha256$${await bcrypt.hash(digest, 12)}`;
    const inserted = await client.query(
      `INSERT INTO users (email, full_name, role, password_hash, is_active)
       VALUES ($1, $2, 'super_admin', $3, true)
       RETURNING id, email, role`,
      [email, fullName, passwordHash],
    );
    await client.query("COMMIT");

    const row = inserted.rows[0];
    console.log(`Super admin created: id=${row.id}, email=${row.email}, role=${row.role}`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(() => {
  console.error("Failed to create super admin. Verify the database, schema, and bootstrap environment variables.");
  process.exit(1);
});
