/**
 * Additive schema guard for deploys that cannot run `prisma migrate deploy`.
 *
 * The app grew new `Student` columns (display name, skill track, GitHub
 * snapshot). When a host only runs `npm run build` / `npm start`, those
 * migrations never reach the database and every query that selects one of the
 * new columns fails — which is exactly what takes /builders, /leaderboard,
 * /github and /builder/[matric] down with a 500.
 *
 * This script runs before the server boots and adds the columns only if they
 * are missing. It never drops or rewrites anything, so it is safe to run on
 * every boot. `prisma migrate deploy` stays the source of truth.
 */
const { PrismaClient } = require("@prisma/client");

const STATEMENTS = [
  // 20261202120000_student_track
  `ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "track" TEXT`,
  // 20261202150000_display_name_github
  `ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "displayName" TEXT`,
  `ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "githubFollowers" INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "githubFollowing" INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "githubPublicRepos" INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "githubStars" INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "githubCommits" INTEGER NOT NULL DEFAULT 0`,
  `ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "githubLanguages" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[]`,
  `ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "githubAvatarUrl" TEXT`,
  `ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "githubSyncedAt" TIMESTAMP(3)`,
];

async function main() {
  const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!url || !/^postgres(ql)?:\/\//.test(url)) {
    console.log("[schema] no Postgres URL in the environment — skipping column sync");
    return;
  }

  const prisma = new PrismaClient({ datasourceUrl: url, log: ["error"] });
  try {
    for (const sql of STATEMENTS) {
      await prisma.$executeRawUnsafe(sql);
    }
    console.log(`[schema] ${STATEMENTS.length} column checks passed`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  // Never block the server on a schema hiccup; the app already reports its own errors.
  console.error("[schema] column sync failed:", err && err.message ? err.message : err);
  process.exit(1);
});
