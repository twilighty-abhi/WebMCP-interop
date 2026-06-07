import { NextResponse } from "next/server";
import { requireProjectAccess } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { executeTool } from "@/lib/execution/engine";
import { handleRouteError, parseJson } from "@/lib/http";
import { sanitizeJson } from "@/lib/observations";
import { executeToolSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const { projectId, toolName, input } = await parseJson(
      request,
      executeToolSchema
    );
    await requireProjectAccess(projectId);
    const log = await prisma.executionLog.create({
      data: { projectId, toolName, input: sanitizeJson(input), status: "running" }
    });

    const result = await executeTool(projectId, toolName, input);

    await prisma.executionLog.update({
      where: { id: log.id },
      data: {
        status: result.status === "success" ? "success" : "failed",
        output: sanitizeJson(result),
        error: result.status === "failed" ? result.message : null
      }
    });

    return NextResponse.json(result, {
      status: result.status === "success" ? 200 : 422
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
