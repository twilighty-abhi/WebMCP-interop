import Link from "next/link";
import { Plus } from "lucide-react";
import { requireCurrentUserEmail } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const ownerEmail = await requireCurrentUserEmail();
  const projects = await prisma.project.findMany({
    where: { ownerEmail },
    include: {
      discoverySessions: {
        orderBy: { startedAt: "desc" },
        take: 1
      },
      capabilities: true
    },
    orderBy: { createdAt: "desc" }
  });
  const activeSessions = projects.filter((project) =>
    project.discoverySessions.some((session) => session.status === "running")
  ).length;
  const capabilityCount = projects.reduce(
    (total, project) => total + project.capabilities.length,
    0
  );

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Connect websites, run discovery sessions, and publish generated MCP endpoints."
        actions={
          <Link
            href="/projects/new"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            New project
          </Link>
        }
      />
      <div className="px-6 py-6">
        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <Metric label="Projects" value={projects.length} />
          <Metric label="Active discovery" value={activeSessions} />
          <Metric label="Generated capabilities" value={capabilityCount} />
        </div>
        {projects.length === 0 ? (
          <EmptyState
            title="No projects yet"
            description="Create a project with the admin dashboard URL you want WebMCP to observe."
          />
        ) : (
          <div className="overflow-hidden rounded-md border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-panel text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">URL</th>
                  <th className="px-4 py-3">Discovery</th>
                  <th className="px-4 py-3">Capabilities</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {projects.map((project) => (
                  <tr key={project.id} className="hover:bg-panel">
                    <td className="px-4 py-4">
                      <Link
                        href={`/projects/${project.id}`}
                        className="font-semibold text-ink hover:text-brand"
                      >
                        {project.name}
                      </Link>
                    </td>
                    <td className="max-w-md truncate px-4 py-4 text-muted">
                      {project.url}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge
                        label={project.discoverySessions[0]?.status ?? "idle"}
                      />
                    </td>
                    <td className="px-4 py-4 text-muted">
                      {project.capabilities.length}
                    </td>
                    <td className="px-4 py-4 text-muted">
                      {project.createdAt.toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-line bg-white p-4 shadow-sm">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-ink">{value}</p>
    </div>
  );
}
