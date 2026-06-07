import { getMcpManifest } from "@/lib/mcp/runtime";

export async function buildWorkerMcpManifest(projectId: string, mcpToken: string) {
  return getMcpManifest(projectId, mcpToken);
}
