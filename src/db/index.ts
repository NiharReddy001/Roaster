import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { getServerEnv } from "@/lib/env";
import * as schema from "./schema";

export type Database = NeonHttpDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
  drizzleDb?: Database;
};

let prodDb: Database | undefined;

/**
 * Returns the singleton Drizzle ORM instance backed by Neon's serverless HTTP driver.
 */
export function getDb(): Database {
  if (process.env.NODE_ENV !== "production") {
    if (!globalForDb.drizzleDb) {
      globalForDb.drizzleDb = drizzle(neon(getServerEnv().DATABASE_URL), {
        schema,
      });
    }
    return globalForDb.drizzleDb;
  }

  if (!prodDb) {
    prodDb = drizzle(neon(getServerEnv().DATABASE_URL), { schema });
  }
  return prodDb;
}

export const db: Database = new Proxy({} as Database, {
  get(_target, prop) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export { schema };
