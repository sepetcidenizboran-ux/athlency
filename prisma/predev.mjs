/*
  Runs before every `npm run dev` ("predev" in package.json), so a `git pull` is all a teammate needs:
  1. applies schema changes to the local database (prisma db push: new tables / columns; never anything that would lose data)
  2. brings the data up to date (prisma/sync-data.ts)
  A step that fails only prints a warning, so the dev server always starts.
*/
import { execSync } from "node:child_process";

function step(cmd, what) {
  try {
    execSync(cmd, { stdio: ["ignore", "pipe", "pipe"] });
    return true;
  } catch (e) {
    const out = `${e.stdout ?? ""}${e.stderr ?? ""}`.trim().split("\n").filter(Boolean).slice(-3).join("\n  ");
    console.warn(`[predev] ${what} skipped:\n  ${out}`);
    return false;
  }
}

if (step("npx prisma db push", "database schema update")) console.log("[predev] database schema is up to date");
try {
  execSync("npx tsx prisma/sync-data.ts", { stdio: "inherit" });
} catch {
  console.warn("[predev] data sync skipped");
}
