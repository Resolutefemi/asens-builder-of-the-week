-- Skill track (frontend, backend, devops, uiux, product, graphic)
-- IF NOT EXISTS keeps this safe on databases where the boot-time column sync
-- (scripts/ensure-schema.cjs) already added it.
ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "track" TEXT;
