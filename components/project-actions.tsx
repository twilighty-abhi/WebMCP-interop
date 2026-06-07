"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bot, Loader2, Play, RotateCw, Square } from "lucide-react";

export function ProjectActions({
  projectId,
  activeSessionId
}: {
  projectId: string;
  activeSessionId?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [scenario, setScenario] = useState("");

  async function call(action: "start" | "stop" | "retry" | "generate") {
    setPending(action);
    setMessage(null);
    const path =
      action === "start"
        ? "/api/discovery/start"
        : action === "stop"
          ? "/api/discovery/stop"
          : action === "retry"
            ? "/api/discovery/retry"
            : "/api/tools/generate";
    const body =
      action === "stop" || action === "retry"
        ? { projectId, sessionId: activeSessionId }
        : action === "start"
          ? { projectId, scenario: scenario.trim() || undefined }
          : { projectId };

    const response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body)
    });
    const payload = await response.json();
    setPending(null);

    if (!response.ok) {
      setMessage(payload.error ?? "Action failed.");
      return;
    }

    if (action === "start") {
      setMessage(formatStartMessage(payload));
    } else if (action === "retry") {
      setMessage(formatRetryMessage(payload));
    } else if (action === "stop") {
      setMessage(
        `Discovery stopped. Generated ${payload.extraction?.generated ?? 0} capabilities.`
      );
    } else {
      setMessage(`Generated ${payload.generated ?? 0} tools.`);
    }
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <label className="block">
        <span className="text-sm font-medium text-ink">Scenario</span>
        <textarea
          value={scenario}
          onChange={(event) => setScenario(event.target.value)}
          placeholder="Example: Book 2 sleeper tickets from NDLS to BCT next Friday. Stop before payment."
          className="mt-2 h-20 w-full resize-none rounded-md border border-line bg-white px-3 py-2 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-blue-100"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <ActionButton
          disabled={Boolean(pending)}
          icon={pending === "start" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          label="Start"
          onClick={() => call("start")}
        />
        <ActionButton
          disabled={!activeSessionId || Boolean(pending)}
          icon={pending === "stop" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Square className="h-4 w-4" />}
          label="Stop"
          onClick={() => call("stop")}
        />
        <ActionButton
          disabled={!activeSessionId || Boolean(pending)}
          icon={pending === "retry" ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCw className="h-4 w-4" />}
          label="Retry load"
          onClick={() => call("retry")}
        />
        <ActionButton
          disabled={Boolean(pending)}
          icon={pending === "generate" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bot className="h-4 w-4" />}
          label="Generate"
          onClick={() => call("generate")}
        />
        {message ? <span className="text-sm text-muted">{message}</span> : null}
      </div>
    </div>
  );
}

function formatRetryMessage(payload: {
  navigationStatus?: string;
  lastError?: string;
  error?: string;
}) {
  if (payload.navigationStatus === "loaded") return "Browser loaded the website.";
  if (payload.navigationStatus === "failed") {
    return "Retry could not load the website yet. Wait a moment and try again.";
  }
  return payload.error ?? "Retry sent to worker.";
}

function formatStartMessage(payload: {
  workerStatus?: string;
  workerError?: string;
}) {
  if (payload.workerStatus === "navigation_failed") {
    return "Browser opened, but the site blocked initial navigation. Try reloading in the launched browser.";
  }
  if (payload.workerStatus === "failed" || payload.workerStatus === "unavailable") {
    return payload.workerError ?? "Discovery worker could not start.";
  }
  return "Discovery session started.";
}

function ActionButton({
  icon,
  label,
  disabled,
  onClick
}: {
  icon: React.ReactNode;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-10 items-center gap-2 rounded-md border border-line bg-white px-3 text-sm font-semibold text-ink transition hover:bg-panel disabled:cursor-not-allowed disabled:opacity-50"
    >
      {icon}
      {label}
    </button>
  );
}
