import { NextResponse } from "next/server";
import { requireProjectAccess } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleRouteError, jsonError } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");
    if (!projectId) return jsonError("projectId is required", 422);
    await requireProjectAccess(projectId);

    const capabilities = await prisma.capability.findMany({
      where: { projectId },
      include: { tool: true },
      orderBy: { createdAt: "asc" }
    });

    const graph = capabilities.reduce<Record<string, unknown[]>>(
      (accumulator, capability) => {
        const metadata = capability.metadata as { entity?: string } | null;
        const entity = metadata?.entity ?? capability.name.split("_").at(-1) ?? "workflow";
        accumulator[entity] = accumulator[entity] ?? [];
        accumulator[entity].push({
          name: capability.name,
          actionType: capability.actionType,
          endpoint: capability.endpoint
        });
        return accumulator;
      },
      {}
    );

    return NextResponse.json({ capabilities, graph });
  } catch (error) {
    return handleRouteError(error);
  }
}
