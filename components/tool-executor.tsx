"use client";

import { useState } from "react";
import { Play } from "lucide-react";

export function ToolExecutor({
  projectId,
  toolName
}: {
  projectId: string;
  toolName: string;
}) {
  const [input, setInput] = useState("{}");
  const [output, setOutput] = useState<string | null>(null);

  async function execute() {
    let parsed: unknown;
    try {
      parsed = JSON.parse(input);
    } catch {
      setOutput("Input must be valid JSON.");
      return;
    }

    const response = await fetch("/api/execute", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ projectId, toolName, input: parsed })
    });
    setOutput(JSON.stringify(await response.json(), null, 2));
  }

  return (
    <div className="space-y-3">
      <textarea
        value={input}
        onChange={(event) => setInput(event.target.value)}
        className="h-28 w-full resize-none rounded-md border border-line bg-panel p-3 font-mono text-xs outline-none focus:border-brand focus:ring-2 focus:ring-blue-100"
      />
      <button
        type="button"
        onClick={execute}
        className="inline-flex h-9 items-center gap-2 rounded-md bg-ink px-3 text-sm font-semibold text-white"
      >
        <Play className="h-4 w-4" />
        Execute
      </button>
      {output ? (
        <pre className="overflow-auto rounded-md bg-ink p-3 text-xs text-white">
          {output}
        </pre>
      ) : null}
    </div>
  );
}
