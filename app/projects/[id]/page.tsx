import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireCurrentUserEmail } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CapabilityGraph } from "@/components/capability-graph";
import { DiscoveryViewer } from "@/components/discovery-viewer";
import { ExecutionLogs } from "@/components/execution-logs";
import { ProjectActions } from "@/components/project-actions";
import { ToolInspector } from "@/components/tool-inspector";
import { PageHeader, Section, StatusBadge } from "@/components/ui";

export const dynamic = "force-dynamic";

type Params = {
  params: Promise<{ id: string }>;
};

export default async function ProjectPage({ params }: Params) {
  const { id } = await params;
  const ownerEmail = await requireCurrentUserEmail();
  const project = await prisma.project.findFirst({
    where: { id, ownerEmail },
    include: {
      discoverySessions: {
        orderBy: { startedAt: "desc" }
      },
      observationEvents: {
        orderBy: { createdAt: "desc" },
        take: 30
      },
      capabilities: {
        include: { tool: true },
        orderBy: { createdAt: "asc" }
      },
      executionLogs: {
        orderBy: { createdAt: "desc" },
        take: 10
      }
    }
  });
  if (!project) notFound();

  const activeSession = project.discoverySessions.find(
    (session) => session.status === "running"
  );

  return (
    <div>
      <PageHeader
        eyebrow={project.url}
        title={project.name}
        description="Run a user-guided discovery session, generate capabilities, inspect tools, and test execution."
        actions={
          <Link
            href={`/projects/${project.id}/mcp`}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-panel"
          >
            <ExternalLink className="h-4 w-4" />
            MCP endpoint
          </Link>
        }
      />
      <div className="space-y-6 px-6 py-6">
        <section className="rounded-md border border-line bg-white p-5 shadow-sm">
          <div className="grid gap-5 xl:grid-cols-[320px_1fr]">
            <div>
              <h2 className="text-base font-semibold text-ink">Discovery control</h2>
              <div className="mt-2 flex items-center gap-2">
                <StatusBadge label={activeSession?.status ?? "idle"} />
                <span className="text-sm text-muted">
                  {activeSession ? activeSession.id : "No active session"}
                </span>
              </div>
            </div>
            <ProjectActions
              projectId={project.id}
              activeSessionId={activeSession?.id}
            />
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-2">
          <Section title="Discovery session viewer">
            <DiscoveryViewer
              sessions={project.discoverySessions}
              events={project.observationEvents}
            />
          </Section>
          <Section title="Capability graph">
            <CapabilityGraph capabilities={project.capabilities} />
          </Section>
        </div>

        <Section title="Tool inspector">
          <ToolInspector
            projectId={project.id}
            capabilities={project.capabilities}
          />
        </Section>

        <Section title="Execution logs">
          <ExecutionLogs logs={project.executionLogs} />
        </Section>
      </div>
    </div>
  );
}
