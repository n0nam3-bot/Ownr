import { neon } from "@neondatabase/serverless";

/** Create the Neon SQL client only inside server-side code. Never expose DATABASE_URL to the browser. */
export function getDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return neon(connectionString);
}
