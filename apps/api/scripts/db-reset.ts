import "dotenv/config";
import { execSync } from "node:child_process";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to run this script");
}

const { hostname } = new URL(databaseUrl);
if (hostname !== "localhost" && hostname !== "127.0.0.1") {
  throw new Error(
    `Refusing to reset a non-local database (host: ${hostname}). This script is for local dev only.`,
  );
}

async function main() {
  const pool = new Pool({ connectionString: databaseUrl });
  try {
    await pool.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
    console.log("Dropped and recreated the public schema.");
  } finally {
    await pool.end();
  }

  execSync("drizzle-kit migrate", { stdio: "inherit", cwd: __dirname + "/.." });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
