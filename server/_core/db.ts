import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { ENV } from "./env";

type DrizzleDb = ReturnType<typeof drizzle<Record<string, unknown>>>;

let dbInstance: DrizzleDb | null = null;

/**
 * Returns a drizzle database instance.
 * Returns null if DATABASE_URL is not configured (e.g., during tests).
 */
export async function getDb(): Promise<DrizzleDb | null> {
  if (!ENV.databaseUrl) {
    return null;
  }

  if (dbInstance) {
    return dbInstance;
  }

  try {
    const pool = mysql.createPool(ENV.databaseUrl);
    dbInstance = drizzle(pool) as unknown as DrizzleDb;
    return dbInstance;
  } catch (err) {
    console.error("[DB] Failed to connect:", err);
    return null;
  }
}
