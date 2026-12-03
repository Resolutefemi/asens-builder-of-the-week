-- Public display name + GitHub activity snapshot

-- IF NOT EXISTS keeps this safe on databases where the boot-time column sync
-- (scripts/ensure-schema.cjs) already added these columns.
ALTER TABLE "Student"
  ADD COLUMN IF NOT EXISTS "displayName" TEXT,
  ADD COLUMN IF NOT EXISTS "githubFollowers" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "githubFollowing" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "githubPublicRepos" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "githubStars" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "githubCommits" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "githubLanguages" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "githubAvatarUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "githubSyncedAt" TIMESTAMP(3);
