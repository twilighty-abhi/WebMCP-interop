import { NextResponse } from "next/server";
import { requireProjectAccess } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { handleRouteError, parseJson } from "@/lib/http";
import { stopDiscoverySchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const { projectId, sessionId } = await parseJson(request, stopDiscoverySchema);
    await requireProjectAccess(projectId);
    await prisma.discoverySession.findFirstOrThrow({
      where: { id: sessionId, projectId, status: "running" },
      select: { id: true }
    });

    const workerResponse = await fetch(`${env.workerUrl}/sessions/retry`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId })
    });
    const payload = await parseWorkerResponse(workerResponse);

    return NextResponse.json(payload, {
      status: workerResponse.ok ? 200 : workerResponse.status
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

async function parseWorkerResponse(response: Response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return { error: text };
  }
}
