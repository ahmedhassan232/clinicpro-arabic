import "dotenv/config";
import { pool } from "@/db";
import { ensureSeed } from "@/lib/seed";

async function main() {
  try {
    await ensureSeed();
    console.log("Seed completed.");
  } catch {
    console.error("Seed failed. Check the database schema and connection, then retry.");
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

void main();
