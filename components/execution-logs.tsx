import type { ExecutionLog } from "@prisma/client";
import { EmptyState, StatusBadge } from "@/components/ui";

export function ExecutionLogs({ logs }: { logs: ExecutionLog[] }) {
  if (logs.length === 0) {
    return (
      <EmptyState
        title="No executions yet"
        description="Call a generated tool to capture inputs, outputs, and failures."
      />
    );
  }

  return (
    <div className="space-y-2">
      {logs.map((log) => (
        <div
          key={log.id}
          className="grid gap-2 rounded-md border border-line bg-panel p-3 text-sm md:grid-cols-[1fr_100px_170px]"
        >
          <div className="min-w-0">
            <p className="truncate font-medium text-ink">{log.toolName}</p>
            {log.error ? <p className="mt-1 truncate text-coral">{log.error}</p> : null}
          </div>
          <StatusBadge label={log.status} />
          <p className="text-muted">{log.createdAt.toLocaleString()}</p>
        </div>
      ))}
    </div>
  );
}
