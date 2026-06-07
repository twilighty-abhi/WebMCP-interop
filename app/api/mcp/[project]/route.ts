import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { handleRouteError, jsonError } from "@/lib/http";
import { getMcpManifest } from "@/lib/mcp/runtime";

type Params = {
  params: Promise<{ project: string }>;
};

export async function GET(request: Request, { params }: Params) {
  try {
    const { project } = await params;
    const token = getMcpToken(request);
    if (!token) return jsonError("MCP token is required", 401);
    const manifest = await getMcpManifest(project, token);
    return NextResponse.json({
      endpoint: `${env.baseUrl}/api/mcp/${project}`,
      transport: "http",
      status: "ready",
      ...manifest
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

function getMcpToken(request: Request) {
  const authorization = request.headers.get("authorization");
  if (authorization?.toLowerCase().startsWith("bearer ")) {
    return authorization.slice("bearer ".length).trim();
  }
  return new URL(request.url).searchParams.get("token")?.trim();
}
