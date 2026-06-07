import { prisma } from "@/lib/db";
import type { ExecutionResult } from "@/types/webmcp";

type ReplayMetadata = {
  replay?: {
    strategy?: "api" | "browser";
    method?: string;
    endpoint?: string;
    requestPayload?: unknown;
  };
  url?: string;
};

export async function executeTool(
  projectId: string,
  toolName: string,
  input: unknown
): Promise<ExecutionResult> {
  const tool = await prisma.tool.findFirst({
    where: {
      name: toolName,
      capability: { projectId }
    },
    include: { capability: true }
  });

  if (!tool) {
    return {
      status: "failed",
      message: `Tool "${toolName}" was not found for this project.`
    };
  }

  const metadata = (tool.capability.metadata ?? {}) as ReplayMetadata;
  if (metadata.replay?.strategy === "api" && metadata.replay.endpoint) {
    return executeApiReplay(metadata, input);
  }

  return {
    status: "failed",
    message:
      "Browser workflow replay is not yet available in this MVP worker boundary."
  };
}

async function executeApiReplay(
  metadata: ReplayMetadata,
  input: unknown
): Promise<ExecutionResult> {
  const method = metadata.replay?.method ?? "POST";
  const endpoint = metadata.replay?.endpoint;

  if (!endpoint) {
    return { status: "failed", message: "Capability is missing an endpoint." };
  }

  try {
    const response = await fetch(endpoint, {
      method,
      headers: { "content-type": "application/json" },
      body: method === "GET" ? undefined : JSON.stringify(input ?? {})
    });

    const contentType = response.headers.get("content-type") ?? "";
    const data = contentType.includes("application/json")
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      return {
        status: "failed",
        data,
        message: `API replay failed with HTTP ${response.status}.`
      };
    }

    return {
      status: "success",
      data,
      message: "Tool executed by replaying the observed API request."
    };
  } catch (error) {
    return {
      status: "failed",
      message: error instanceof Error ? error.message : "API replay failed."
    };
  }
}
