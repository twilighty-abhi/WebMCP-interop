import type { Capability, Tool } from "@prisma/client";
import { ToolExecutor } from "@/components/tool-executor";
import { EmptyState } from "@/components/ui";

type CapabilityWithTool = Capability & { tool: Tool | null };

export function ToolInspector({
  projectId,
  capabilities
}: {
  projectId: string;
  capabilities: CapabilityWithTool[];
}) {
  const tools = capabilities.filter((capability) => capability.tool);

  if (tools.length === 0) {
    return (
      <EmptyState
        title="No tools generated"
        description="Generate tools after discovery to inspect schemas and test execution."
      />
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {tools.map((capability) => (
        <article key={capability.id} className="rounded-md border border-line bg-panel p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-ink">{capability.tool!.name}</h3>
              <p className="mt-1 text-sm text-muted">{capability.description}</p>
            </div>
            <span className="rounded-full bg-white px-2 py-1 text-xs font-medium text-muted">
              {capability.actionType}
            </span>
          </div>
          <pre className="mt-4 max-h-48 overflow-auto rounded-md bg-white p-3 text-xs text-muted">
            {JSON.stringify(capability.tool!.schema, null, 2)}
          </pre>
          <div className="mt-4">
            <ToolExecutor projectId={projectId} toolName={capability.tool!.name} />
          </div>
        </article>
      ))}
    </div>
  );
}
