import { notFound } from "next/navigation";
import { Copy, Server } from "lucide-react";
import { requireCurrentUserEmail } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { PageHeader, Section } from "@/components/ui";

export const dynamic = "force-dynamic";

type Params = {
  params: Promise<{ id: string }>;
};

export default async function McpEndpointPage({ params }: Params) {
  const { id } = await params;
  const ownerEmail = await requireCurrentUserEmail();
  const project = await prisma.project.findFirst({
    where: { id, ownerEmail },
    include: {
      capabilities: { include: { tool: true } }
    }
  });
  if (!project) notFound();
  const endpoint = `${env.baseUrl}/api/mcp/${project.id}?token=${project.mcpToken}`;
  const tools = project.capabilities.filter((capability) => capability.tool);

  return (
    <div>
      <PageHeader
        eyebrow={project.name}
        title="MCP endpoint"
        description="Project-scoped endpoint metadata and generated tool manifest for AI agent integration."
      />
      <div className="grid gap-6 px-6 py-6 xl:grid-cols-[1fr_360px]">
        <Section title="Endpoint details">
          <div className="rounded-md border border-line bg-panel p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-muted">
              <Server className="h-4 w-4" />
              HTTP transport
            </div>
            <p className="mt-3 break-all font-mono text-sm text-ink">{endpoint}</p>
          </div>
          <div className="mt-5 rounded-md bg-ink p-4 text-sm text-white">
            <div className="flex items-center gap-2 font-semibold">
              <Copy className="h-4 w-4" />
              Agent connection
            </div>
            <pre className="mt-3 overflow-auto text-xs">
{`{
  "mcpServers": {
    "${project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}": {
      "url": "${endpoint}"
    }
  }
}`}
            </pre>
          </div>
        </Section>
        <Section title="Manifest summary">
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-muted">Project URL</dt>
              <dd className="mt-1 break-all font-medium text-ink">{project.url}</dd>
            </div>
            <div>
              <dt className="text-muted">Generated tools</dt>
              <dd className="mt-1 font-medium text-ink">{tools.length}</dd>
            </div>
            <div>
              <dt className="text-muted">Manifest route</dt>
              <dd className="mt-1 font-medium text-ink">GET /api/mcp/[project]</dd>
            </div>
          </dl>
        </Section>
      </div>
    </div>
  );
}
