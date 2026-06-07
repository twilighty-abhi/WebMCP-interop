import type { Capability, Tool } from "@prisma/client";
import { EmptyState } from "@/components/ui";

type CapabilityWithTool = Capability & { tool: Tool | null };

export function CapabilityGraph({
  capabilities
}: {
  capabilities: CapabilityWithTool[];
}) {
  if (capabilities.length === 0) {
    return (
      <EmptyState
        title="No capability graph yet"
        description="Run discovery and generate tools to see entities and actions."
      />
    );
  }

  const grouped = capabilities.reduce<Record<string, CapabilityWithTool[]>>(
    (accumulator, capability) => {
      const metadata = capability.metadata as { entity?: string } | null;
      const entity = metadata?.entity ?? capability.name.split("_").at(-1) ?? "workflow";
      accumulator[entity] = accumulator[entity] ?? [];
      accumulator[entity].push(capability);
      return accumulator;
    },
    {}
  );

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {Object.entries(grouped).map(([entity, items]) => (
        <div key={entity} className="rounded-md border border-line bg-panel p-4">
          <p className="font-semibold capitalize text-ink">{entity.replace(/_/g, " ")}</p>
          <div className="mt-3 space-y-2">
            {items.map((capability) => (
              <div
                key={capability.id}
                className="flex items-center justify-between gap-3 rounded-md bg-white px-3 py-2 text-sm"
              >
                <span>{capability.name}</span>
                <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-brand">
                  {capability.actionType}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
