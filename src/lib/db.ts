import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

// A thin Postgres client. Returns null when DATABASE_URL is not set, so the app
// runs as a preview on the mock model with no database. When connected, it logs
// normally. This means local testing works before Neon is wired up.
let warned = false;

export function getSql(): NeonQueryFunction<false, false> | null {
  const url = process.env.DATABASE_URL;
  if (!url) {
    if (!warned) {
      console.warn("DATABASE_URL not set: running in preview mode, no data is being logged.");
      warned = true;
    }
    return null;
  }
  return neon(url);
}
