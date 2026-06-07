-- CreateEnum
CREATE TYPE "DiscoveryStatus" AS ENUM ('idle', 'running', 'stopped', 'failed', 'completed');

-- CreateEnum
CREATE TYPE "ObservationType" AS ENUM ('click', 'form_submit', 'input_change', 'navigation', 'fetch', 'xhr', 'network_request', 'network_response');

-- CreateEnum
CREATE TYPE "CapabilityActionType" AS ENUM ('create', 'read', 'update', 'delete', 'export', 'custom');

-- CreateEnum
CREATE TYPE "ExecutionStatus" AS ENUM ('running', 'success', 'failed');

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiscoverySession" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "status" "DiscoveryStatus" NOT NULL DEFAULT 'idle',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "stoppedAt" TIMESTAMP(3),

    CONSTRAINT "DiscoverySession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ObservationEvent" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "type" "ObservationType" NOT NULL,
    "url" TEXT,
    "selector" TEXT,
    "label" TEXT,
    "method" TEXT,
    "endpoint" TEXT,
    "requestPayload" JSONB,
    "responsePayload" JSONB,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ObservationEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Capability" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "actionType" "CapabilityActionType" NOT NULL,
    "endpoint" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Capability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tool" (
    "id" TEXT NOT NULL,
    "capabilityId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "schema" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tool_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExecutionLog" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "toolName" TEXT NOT NULL,
    "input" JSONB,
    "output" JSONB,
    "status" "ExecutionStatus" NOT NULL DEFAULT 'running',
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExecutionLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Project_createdAt_idx" ON "Project"("createdAt");

-- CreateIndex
CREATE INDEX "DiscoverySession_projectId_status_idx" ON "DiscoverySession"("projectId", "status");

-- CreateIndex
CREATE INDEX "ObservationEvent_projectId_createdAt_idx" ON "ObservationEvent"("projectId", "createdAt");

-- CreateIndex
CREATE INDEX "ObservationEvent_sessionId_createdAt_idx" ON "ObservationEvent"("sessionId", "createdAt");

-- CreateIndex
CREATE INDEX "ObservationEvent_type_idx" ON "ObservationEvent"("type");

-- CreateIndex
CREATE INDEX "Capability_projectId_actionType_idx" ON "Capability"("projectId", "actionType");

-- CreateIndex
CREATE UNIQUE INDEX "Capability_projectId_name_key" ON "Capability"("projectId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "Tool_capabilityId_key" ON "Tool"("capabilityId");

-- CreateIndex
CREATE INDEX "Tool_name_idx" ON "Tool"("name");

-- CreateIndex
CREATE INDEX "ExecutionLog_projectId_createdAt_idx" ON "ExecutionLog"("projectId", "createdAt");

-- CreateIndex
CREATE INDEX "ExecutionLog_toolName_idx" ON "ExecutionLog"("toolName");

-- AddForeignKey
ALTER TABLE "DiscoverySession" ADD CONSTRAINT "DiscoverySession_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ObservationEvent" ADD CONSTRAINT "ObservationEvent_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "DiscoverySession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ObservationEvent" ADD CONSTRAINT "ObservationEvent_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Capability" ADD CONSTRAINT "Capability_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tool" ADD CONSTRAINT "Tool_capabilityId_fkey" FOREIGN KEY ("capabilityId") REFERENCES "Capability"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExecutionLog" ADD CONSTRAINT "ExecutionLog_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
