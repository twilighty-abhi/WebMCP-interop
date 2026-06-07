ALTER TABLE "Project" ADD COLUMN "ownerEmail" TEXT NOT NULL DEFAULT 'legacy@webmcp.local';
ALTER TABLE "Project" ADD COLUMN "mcpToken" TEXT;

ALTER TABLE "Project" ALTER COLUMN "ownerEmail" DROP DEFAULT;
UPDATE "Project" SET "mcpToken" = md5("id" || random()::text || clock_timestamp()::text) WHERE "mcpToken" IS NULL;
ALTER TABLE "Project" ALTER COLUMN "mcpToken" SET NOT NULL;

CREATE INDEX "Project_ownerEmail_createdAt_idx" ON "Project"("ownerEmail", "createdAt");
CREATE UNIQUE INDEX "Project_mcpToken_key" ON "Project"("mcpToken");
