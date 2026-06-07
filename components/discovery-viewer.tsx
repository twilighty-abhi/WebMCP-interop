import type { DiscoverySession, ObservationEvent } from "@prisma/client";
import { EmptyState, StatusBadge } from "@/components/ui";

export function DiscoveryViewer({
  sessions,
  events
}: {
  sessions: DiscoverySession[];
  events: ObservationEvent[];
}) {
  if (sessions.length === 0) {
    return (
      <EmptyState
        title="No discovery sessions"
        description="Start discovery, log in manually, and perform a workflow in Chromium."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-3">
        {sessions.slice(0, 3).map((session) => (
          <div key={session.id} className="rounded-md border border-line bg-panel p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-ink">
                {session.startedAt.toLocaleString()}
              </p>
              <StatusBadge label={session.status} />
            </div>
            <p className="mt-2 break-all font-mono text-xs text-muted">{session.id}</p>
            {session.scenario ? (
              <p className="mt-2 line-clamp-3 text-xs leading-5 text-muted">
                {session.scenario}
              </p>
            ) : null}
          </div>
        ))}
      </div>
      <div className="space-y-2">
        {events.slice(0, 12).map((event) => (
          <div
            key={event.id}
            className="grid gap-2 rounded-md border border-line bg-white p-3 text-sm md:grid-cols-[120px_1fr]"
          >
            <span className="font-medium text-ink">{event.type}</span>
            <div className="min-w-0">
              <p className="truncate text-muted">
                {event.label || event.endpoint || event.url || "Observation event"}
              </p>
              <p className="mt-1 truncate font-mono text-xs text-muted">
                {event.method ? `${event.method} ` : ""}
                {event.endpoint ?? event.selector ?? ""}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
