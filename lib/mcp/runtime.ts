import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { executeTool } from "@/lib/execution/engine";

export async function createProjectMcpServer(projectId: string, mcpToken: string) {
  const project = await prisma.project.findFirstOrThrow({
    where: { id: projectId, mcpToken },
    include: {
      capabilities: {
        include: { tool: true },
        orderBy: { createdAt: "asc" }
      }
    }
  });

  const server = new McpServer({
    name: `WebMCP ${project.name}`,
    version: "0.1.0"
  });

  for (const capability of project.capabilities) {
    if (!capability.tool) continue;
    server.tool(
      capability.tool.name,
      capability.description,
      { input: z.unknown().optional() },
      async (input) => {
        const result = await executeTool(
          projectId,
          capability.tool!.name,
          input.input
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2)
            }
          ]
        };
      }
    );
  }

  return server;
}

export async function getMcpManifest(projectId: string, mcpToken: string) {
  const project = await prisma.project.findFirstOrThrow({
    where: { id: projectId, mcpToken },
    include: {
      capabilities: {
        include: { tool: true },
        orderBy: { createdAt: "asc" }
      }
    }
  });

  return {
    project: {
      id: project.id,
      name: project.name,
      url: project.url
    },
    server: {
      name: `WebMCP ${project.name}`,
      version: "0.1.0"
    },
    tools: project.capabilities
      .filter((capability) => capability.tool)
      .map((capability) => ({
        name: capability.tool!.name,
        description: capability.description,
        actionType: capability.actionType,
        endpoint: capability.endpoint,
        schema: capability.tool!.schema
      }))
  };
}
