import "dotenv/config";
import { createHash, randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { copyFile, mkdir, readFile, realpath, rm, stat, writeFile } from "node:fs/promises";
import { constants, createReadStream } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, relative, resolve, join, sep } from "node:path";
import { Pool, type PoolClient } from "pg";

const DELETE_ORDER = [
  "notifications",
  "insurance_claims",
  "transactions",
  "prescriptions",
  "lab_requests",
  "radiology_requests",
  "encounters",
  "appointments",
  "invoices",
  "expenses",
  "patients",
] as const;

type Counts = Record<(typeof DELETE_ORDER)[number], number>;
type Mode = "dry-run" | "execute" | "backup-only";
type Target = { host: string; port: number; database: string; environment: "development"; isLocalHost: boolean };
type DatabaseIdentity = { database: string; server_host: string | null; server_port: number };
type OrganizationPlan = {
  id: number;
  name: string;
  slug: string;
  counts: Counts;
  preserved: Record<string, number>;
  clinicUserIds: number[];
};

function argument(name: string): string | undefined {
  const prefix = `${name}=`;
  return process.argv.slice(2).find((arg) => arg.startsWith(prefix))?.slice(prefix.length);
}

function isSafeSqlState(value: unknown): value is string {
  return typeof value === "string" && /^[0-9A-Z]{5}$/.test(value);
}

function verifyTarget(): Target {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  if (process.env.RESET_TARGET_ENV !== "development") {
    throw new Error("Set RESET_TARGET_ENV=development only after verifying the target database");
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to run while NODE_ENV=production");
  }

  const url = new URL(process.env.DATABASE_URL);
  const database = decodeURIComponent(url.pathname.replace(/^\//, ""));
  const expectedDatabase = process.env.RESET_EXPECTED_DATABASE;
  if (!expectedDatabase || database !== expectedDatabase) {
    throw new Error("RESET_EXPECTED_DATABASE must match the database name in DATABASE_URL");
  }

  const localHosts = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
  const isLocalHost = localHosts.has(url.hostname.toLowerCase());
  if (!isLocalHost && process.env.RESET_ALLOW_REMOTE_DEVELOPMENT !== "true") {
    throw new Error("Remote database requires RESET_ALLOW_REMOTE_DEVELOPMENT=true after verification");
  }

  return {
    host: url.hostname,
    port: Number(url.port || 5432),
    database,
    environment: "development",
    isLocalHost,
  };
}

function getMode(): Mode {
  const args = new Set(process.argv.slice(2));
  const modes: Mode[] = ["--dry-run", "--execute", "--backup-only"]
    .filter((flag) => args.has(flag))
    .map((flag) => flag === "--backup-only" ? "backup-only" : flag.slice(2) as "dry-run" | "execute");
  if (modes.length !== 1) {
    throw new Error("Choose exactly one mode: --dry-run, --backup-only, or --execute");
  }
  return modes[0];
}

function getOrganizationIds(): number[] {
  const rawList = argument("--organization-ids");
  const rawSingle = argument("--organization-id") ?? argument("--org-id");
  if (rawList && rawSingle) throw new Error("Use either --organization-ids or one single-organization flag, not both");
  const raw = rawList ?? rawSingle;
  if (!raw) throw new Error("Provide --organization-ids=<comma-separated IDs>");
  const values = raw.split(",").map((part) => Number(part.trim()));
  if (!values.length || values.some((value) => !Number.isSafeInteger(value) || value < 1)) {
    throw new Error("Organization IDs must be positive integers");
  }
  if (new Set(values).size !== values.length) throw new Error("Organization IDs must be unique");
  return values.sort((a, b) => a - b);
}

async function countRows(client: PoolClient, organizationId: number): Promise<Counts> {
  const columns = await client.query<{ table_name: string; column_name: string }>(
    "SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = current_schema()",
  );
  const organizationScopedTables = new Set(
    columns.rows.filter((row) => row.column_name === "organization_id").map((row) => row.table_name),
  );
  const counts = {} as Counts;
  for (const table of DELETE_ORDER) {
    if (!organizationScopedTables.has(table)) {
      throw new Error(`Missing organization-scoped table or column: ${table}. No data was modified.`);
    }
    const result = await client.query<{ count: string }>(
      `SELECT count(*)::text AS count FROM "${table}" WHERE "organization_id" = $1`,
      [organizationId],
    );
    counts[table] = Number(result.rows[0]?.count ?? 0);
  }
  return counts;
}

async function getClinicUserIds(client: PoolClient, organizationId: number): Promise<number[]> {
  const result = await client.query<{ user_id: number }>(
    `SELECT DISTINCT user_id FROM (
      SELECT user_id FROM memberships WHERE organization_id = $1
      UNION SELECT user_id FROM doctors WHERE organization_id = $1 AND user_id IS NOT NULL
      UNION SELECT user_id FROM patients WHERE organization_id = $1 AND user_id IS NOT NULL
    ) AS clinic_users`,
    [organizationId],
  );
  return result.rows.map((row) => Number(row.user_id));
}

async function getPreservedCounts(client: PoolClient, organizationId: number, clinicUserIds: number[]) {
  const result = await client.query<{
    organization: number;
    clinics: number;
    branches: number;
    departments: number;
    memberships: number;
    doctors: number;
    users: number;
    sessions: number;
    subscriptions: number;
    plans: number;
    specialties: number;
    services: number;
    lab_tests: number;
    products: number;
    audit_logs: number;
    roles: number;
    permissions: number;
    role_permissions: number;
    system_settings: number;
    platform_invoices: number;
    payments: number;
  }>(`SELECT
    (SELECT count(*)::int FROM organizations WHERE id = $1) AS organization,
    (SELECT count(*)::int FROM clinics WHERE organization_id = $1) AS clinics,
    (SELECT count(*)::int FROM branches WHERE organization_id = $1) AS branches,
    (SELECT count(*)::int FROM departments WHERE organization_id = $1) AS departments,
    (SELECT count(*)::int FROM memberships WHERE organization_id = $1) AS memberships,
    (SELECT count(*)::int FROM doctors WHERE organization_id = $1) AS doctors,
    (SELECT count(*)::int FROM users WHERE id = ANY($2::int[])) AS users,
    (SELECT count(*)::int FROM sessions WHERE user_id = ANY($2::int[])) AS sessions,
    (SELECT count(*)::int FROM subscriptions WHERE organization_id = $1) AS subscriptions,
    (SELECT count(*)::int FROM plans) AS plans,
    (SELECT count(*)::int FROM specialties) AS specialties,
    (SELECT count(*)::int FROM services WHERE organization_id = $1) AS services,
    (SELECT count(*)::int FROM lab_tests WHERE organization_id = $1) AS lab_tests,
    (SELECT count(*)::int FROM products WHERE organization_id = $1) AS products,
    (SELECT count(*)::int FROM audit_logs WHERE organization_id = $1) AS audit_logs,
    (SELECT count(*)::int FROM roles) AS roles,
    (SELECT count(*)::int FROM permissions) AS permissions,
    (SELECT count(*)::int FROM role_permissions) AS role_permissions,
    (SELECT count(*)::int FROM system_settings) AS system_settings,
    (SELECT count(*)::int FROM platform_invoices WHERE organization_id = $1) AS platform_invoices,
    (SELECT count(*)::int FROM payments WHERE organization_id = $1) AS payments`,
  [organizationId, clinicUserIds]);
  return result.rows[0];
}

async function inspectCascadingDeletes(client: PoolClient): Promise<{ referencing_table: string; referenced_table: string }[]> {
  const result = await client.query<{ referencing_table: string; referenced_table: string }>(
    `SELECT tc.table_name AS referencing_table, ccu.table_name AS referenced_table
     FROM information_schema.table_constraints tc
     JOIN information_schema.constraint_column_usage ccu
       ON ccu.constraint_name = tc.constraint_name AND ccu.constraint_schema = tc.constraint_schema
     JOIN information_schema.referential_constraints rc
       ON rc.constraint_name = tc.constraint_name AND rc.constraint_schema = tc.constraint_schema
     WHERE tc.constraint_type = 'FOREIGN KEY'
       AND tc.table_schema = current_schema()
       AND rc.delete_rule = 'CASCADE'
       AND ccu.table_name = ANY($1::text[])`,
    [DELETE_ORDER],
  );
  return result.rows;
}

function planHash(target: Target, organizations: OrganizationPlan[]): string {
  const plan = organizations.map(({ id, name, slug, counts, preserved }) => ({ id, name, slug, counts, preserved }));
  return createHash("sha256")
    .update(JSON.stringify({ host: target.host, port: target.port, database: target.database, organizations: plan }))
    .digest("hex");
}

async function assertOutsideProject(path: string): Promise<void> {
  const [projectRoot, targetPath] = await Promise.all([realpath(process.cwd()), realpath(path)]);
  const relativePath = relative(projectRoot, targetPath);
  const outside = relativePath === ".." || relativePath.startsWith(".." + sep) || isAbsolute(relativePath);
  if (!outside) throw new Error("Store the database backup outside the project directory");
}

async function sha256File(path: string): Promise<string> {
  return new Promise((resolveHash, reject) => {
    const hash = createHash("sha256");
    const stream = createReadStream(path);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("error", reject);
    stream.on("end", () => resolveHash(hash.digest("hex")));
  });
}

function runWsl(args: string[], input?: string): { status: number | null; stdout: string; error: boolean } {
  const result = spawnSync("wsl.exe", ["--exec", ...args], {
    encoding: "utf8",
    windowsHide: true,
    input,
    maxBuffer: 4 * 1024 * 1024,
  });
  return { status: result.status, stdout: String(result.stdout ?? ""), error: Boolean(result.error) };
}

function wslPath(path: string): string {
  const result = runWsl(["wslpath", "-a", resolve(path)]);
  if (result.error || result.status !== 0 || !result.stdout.trim()) {
    throw new Error("Could not map the backup path into WSL");
  }
  return result.stdout.trim();
}

function archiveDatabase(listing: string): string | undefined {
  const dbLine = listing.split(/\r?\n/).find((line) => /^;\s*dbname:/i.test(line));
  return dbLine?.replace(/^;\s*dbname:\s*/, "").replace(/^"|"$/g, "").trim();
}

async function verifyBackup(path: string, target: Target, identity: DatabaseIdentity): Promise<{ bytes: number; sha256: string }> {
  const resolved = resolve(path);
  const manifestPath = resolved + ".manifest.json";
  const file = await stat(resolved).catch(() => null);
  if (!file?.isFile() || file.size === 0) throw new Error("The requested backup file does not exist or is empty");

  const manifestText = await readFile(manifestPath, "utf8").catch(() => null);
  if (!manifestText) throw new Error("Backup source manifest is missing");
  await assertOutsideProject(resolved);
  await assertOutsideProject(manifestPath);
  let manifest: {
    databaseHost?: string;
    databasePort?: number;
    databaseName?: string;
    serverHost?: string | null;
    serverPort?: number;
    archiveSha256?: string;
  };
  try {
    manifest = JSON.parse(manifestText) as typeof manifest;
  } catch {
    throw new Error("Backup source manifest is invalid");
  }
  const sha256 = await sha256File(resolved);
  if (manifest.databaseHost !== target.host || manifest.databasePort !== target.port
    || manifest.databaseName !== target.database || manifest.serverHost !== identity.server_host
    || manifest.serverPort !== identity.server_port || manifest.archiveSha256 !== sha256) {
    throw new Error("Backup source or checksum does not match the currently connected database");
  }

  const listing = runWsl(["pg_restore", "--list", wslPath(resolved)]);
  if (listing.error || listing.status !== 0) throw new Error("Backup could not be read by pg_restore --list");
  if (archiveDatabase(listing.stdout) !== target.database) {
    throw new Error("Backup database name does not match the verified target database");
  }
  return { bytes: file.size, sha256 };
}

function pgpassEscape(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/:/g, "\\:");
}

async function createBackup(target: Target, identity: DatabaseIdentity): Promise<{ path: string; bytes: number; sha256: string }> {
  const url = new URL(process.env.DATABASE_URL as string);
  const username = decodeURIComponent(url.username);
  const password = decodeURIComponent(url.password);
  if (/[\r\n]/.test(username) || /[\r\n]/.test(password)) {
    throw new Error("The database username or password cannot be represented safely in a temporary pgpass file");
  }
  const pgpassLine = pgpassEscape(target.host) + ":" + target.port + ":" + pgpassEscape(target.database)
    + ":" + pgpassEscape(username) + ":" + pgpassEscape(password) + "\n";
  const pgpassSetup = runWsl([
    "bash", "-lc",
    "umask 077; file=$(mktemp /tmp/clinicpro-pgpass.XXXXXX); cat > \"$file\"; chmod 600 \"$file\"; printf '%s' \"$file\"",
  ], pgpassLine);
  if (pgpassSetup.error || pgpassSetup.status !== 0 || !pgpassSetup.stdout.trim()) {
    throw new Error("Could not prepare a private temporary PostgreSQL password file");
  }
  const pgpassPath = pgpassSetup.stdout.trim();
  let partialPath: string | undefined;
  try {
    const backupDirectory = resolve(argument("--backup-dir")
      ?? join(process.env.LOCALAPPDATA || homedir(), "ClinicPro", "backups"));
    await mkdir(backupDirectory, { recursive: true });
    await assertOutsideProject(backupDirectory);
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const path = resolve(backupDirectory, "clinicpro-" + target.database + "-" + stamp + "-" + randomUUID() + ".dump");
    partialPath = path + ".partial";
    const manifestPath = path + ".manifest.json";

    const sanitizedUrl = new URL(process.env.DATABASE_URL as string);
    sanitizedUrl.password = "";
    const dump = runWsl([
      "env", "PGPASSFILE=" + pgpassPath, "pg_dump", "--format=custom", "--no-password",
      "--dbname", sanitizedUrl.toString(), "--file", wslPath(partialPath),
    ]);
    if (dump.error || dump.status !== 0) throw new Error("pg_dump failed; no backup was published");
    const partialFile = await stat(partialPath).catch(() => null);
    if (!partialFile?.isFile() || partialFile.size === 0) throw new Error("pg_dump produced an empty backup");
    const listing = runWsl(["pg_restore", "--list", wslPath(partialPath)]);
    if (listing.error || listing.status !== 0 || archiveDatabase(listing.stdout) !== target.database) {
      throw new Error("The generated backup failed pg_restore validation");
    }

    await copyFile(partialPath, path, constants.COPYFILE_EXCL);
    const sha256 = await sha256File(path);
    const manifest = {
      version: 1,
      createdAt: new Date().toISOString(),
      databaseHost: target.host,
      databasePort: target.port,
      databaseName: target.database,
      serverHost: identity.server_host,
      serverPort: identity.server_port,
      archiveSha256: sha256,
    };
    await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n", { encoding: "utf8", flag: "wx", mode: 0o600 });
    const verified = await verifyBackup(path, target, identity);
    return { path, bytes: verified.bytes, sha256: verified.sha256 };
  } finally {
    if (partialPath) await rm(partialPath, { force: true });
    await runWsl(["rm", "-f", "--", pgpassPath]);
  }
}

async function databaseIdentity(client: PoolClient): Promise<DatabaseIdentity> {
  const result = await client.query<DatabaseIdentity>(
    "SELECT current_database() AS database, inet_server_addr()::text AS server_host, inet_server_port() AS server_port",
  );
  const identity = result.rows[0];
  if (!identity) throw new Error("Could not verify the connected PostgreSQL database identity");
  return identity;
}

async function loadOrganizationPlans(client: PoolClient, organizationIds: number[]): Promise<OrganizationPlan[]> {
  const result = await client.query<{ id: number; name: string; slug: string }>(
    "SELECT id, name, slug FROM organizations WHERE id = ANY($1::int[]) ORDER BY id",
    [organizationIds],
  );
  if (result.rows.length !== organizationIds.length) {
    const found = new Set(result.rows.map((row) => Number(row.id)));
    const missing = organizationIds.filter((id) => !found.has(id));
    throw new Error("Requested organization IDs not found: " + missing.join(", "));
  }

  const plans: OrganizationPlan[] = [];
  for (const organization of result.rows) {
    const counts = await countRows(client, organization.id);
    const clinicUserIds = await getClinicUserIds(client, organization.id);
    const preserved = await getPreservedCounts(client, organization.id, clinicUserIds);
    plans.push({ id: organization.id, name: organization.name, slug: organization.slug, counts, preserved, clinicUserIds });
  }
  return plans;
}

async function main() {
  const mode = getMode();
  const organizationIds = mode === "backup-only" ? [] : getOrganizationIds();
  const target = verifyTarget();
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  let approvedPlanHash: string | undefined;

  try {
    if (mode === "execute") {
      if (!process.argv.slice(2).includes("--confirm-delete")) {
        throw new Error("Execution requires the explicit --confirm-delete flag");
      }
      if (argument("--confirm-organization-ids") !== organizationIds.join(",")) {
        throw new Error("Execution requires --confirm-organization-ids=<same sorted IDs>");
      }
      approvedPlanHash = argument("--plan-hash");
      if (!approvedPlanHash || !/^[a-f0-9]{64}$/.test(approvedPlanHash)) {
        throw new Error("Execution requires the SHA-256 --plan-hash from the reviewed dry run");
      }
      if (!argument("--backup-file")) throw new Error("Execution requires --backup-file=<verified backup>");
    }

    const client = await pool.connect();
    try {
      await client.query(mode === "execute" ? "BEGIN ISOLATION LEVEL SERIALIZABLE" : "BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
      const identity = await databaseIdentity(client);
      if (identity.database !== target.database || identity.server_port !== target.port) {
        throw new Error("Connected database does not match the verified target database");
      }

      if (mode === "backup-only") {
        await client.query("ROLLBACK");
        const backup = await createBackup(target, identity);
        console.log(JSON.stringify({
          mode,
          databaseHost: target.host,
          databasePort: target.port,
          database: target.database,
          databaseServerHost: identity.server_host,
          databaseServerPort: identity.server_port,
          backupFile: backup.path,
          manifestFile: backup.path + ".manifest.json",
          bytes: backup.bytes,
          sha256: backup.sha256,
          pgRestoreListVerified: true,
          sourceMatchedCurrentDatabase: true,
        }, null, 2));
        return;
      }

      const cascades = await inspectCascadingDeletes(client);
      if (mode === "execute" && cascades.length) {
        throw new Error("CASCADE references were found; execution is blocked until they are reviewed");
      }
      const plans = await loadOrganizationPlans(client, organizationIds);
      const hash = planHash(target, plans);
      const countsByTable = Object.fromEntries(DELETE_ORDER.map((table) => [
        table,
        plans.reduce((total, plan) => total + plan.counts[table], 0),
      ])) as Counts;
      const totalRows = Object.values(countsByTable).reduce((total, value) => total + value, 0);
      console.log(JSON.stringify({
        mode,
        databaseHost: target.host,
        databasePort: target.port,
        database: identity.database,
        databaseServerHost: identity.server_host,
        databaseServerPort: identity.server_port,
        environment: target.environment,
        organizations: plans.map(({ clinicUserIds: _clinicUserIds, ...plan }) => plan),
        totalsByTableToDelete: countsByTable,
        totalRowsToDelete: totalRows,
        cascadeReferences: cascades,
        planHash: hash,
      }, null, 2));

      if (mode === "dry-run") {
        await client.query("ROLLBACK");
        return;
      }

      if (!totalRows) {
        await client.query("ROLLBACK");
        console.log("Nothing to delete; no backup was required and no data was modified.");
        return;
      }

      if (hash !== approvedPlanHash) {
        throw new Error("Database counts changed since dry-run; review a new plan before execution");
      }
      const backupFile = argument("--backup-file");
      if (!backupFile) throw new Error("Execution requires --backup-file=<restorable backup>");
      await verifyBackup(backupFile, target, identity);

      await client.query("SELECT id FROM organizations WHERE id = ANY($1::int[]) FOR UPDATE", [organizationIds]);
      for (const table of DELETE_ORDER) {
        await client.query(
          "SELECT count(*) FROM (SELECT id FROM \"" + table + "\" WHERE organization_id = ANY($1::int[]) FOR UPDATE) AS locked_rows",
          [organizationIds],
        );
      }
      const lockedPlans = await loadOrganizationPlans(client, organizationIds);
      if (planHash(target, lockedPlans) !== hash) {
        throw new Error("Cleanup rows changed during validation; rerun dry-run before proceeding");
      }

      const deleted: Partial<Counts> = {};
      for (const table of DELETE_ORDER) {
        const result = await client.query(
          "DELETE FROM \"" + table + "\" WHERE organization_id = ANY($1::int[])",
          [organizationIds],
        );
        deleted[table] = result.rowCount ?? 0;
        if (deleted[table] !== countsByTable[table]) {
          throw new Error("Deleted row count changed for " + table + "; transaction rolled back");
        }
      }

      const organizationCheck = await client.query("SELECT id FROM organizations WHERE id = ANY($1::int[])", [organizationIds]);
      if (organizationCheck.rowCount !== organizationIds.length) throw new Error("A protected organization changed; transaction rolled back");
      for (const plan of plans) {
        const preservedAfter = await getPreservedCounts(client, plan.id, plan.clinicUserIds);
        if (JSON.stringify(preservedAfter) !== JSON.stringify(plan.preserved)) {
          throw new Error("Protected clinic data changed; transaction rolled back");
        }
      }

      await client.query("COMMIT");
      console.log(JSON.stringify({
        mode,
        deletedRowsByTable: deleted,
        organizationIdsPreserved: organizationIds,
        protectedRowsPreserved: true,
        backupFile: resolve(backupFile),
      }, null, 2));
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  } finally {
    await pool.end();
  }
}

void main().catch((error: unknown) => {
  const code = error && typeof error === "object" && "code" in error && isSafeSqlState(error.code)
    ? ` (SQLSTATE ${error.code})`
    : "";
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error(`Clinic data reset stopped: ${message}${code}`);
  process.exitCode = 1;
});
