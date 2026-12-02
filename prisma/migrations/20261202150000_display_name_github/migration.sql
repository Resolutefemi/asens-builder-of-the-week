-- Public display name + GitHub activity snapshot

ALTER TABLE "Student"
  ADD COLUMN "displayName" TEXT,
  ADD COLUMN "githubFollowers" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "githubFollowing" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "githubPublicRepos" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "githubStars" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "githubCommits" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "githubLanguages" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "githubAvatarUrl" TEXT,
  ADD COLUMN "githubSyncedAt" TIMESTAMP(3);
