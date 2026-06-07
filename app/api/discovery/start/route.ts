import { NextResponse } from "next/server";
import { requireProjectAccess } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { handleRouteError, parseJson } from "@/lib/http";
import { startDiscoverySchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const { projectId, scenario } = await parseJson(request, startDiscoverySchema);
    const ownerEmail = await requireProjectAccess(projectId);
    const project = await prisma.project.findFirstOrThrow({
      where: { id: projectId, ownerEmail }
    });

    await prisma.discoverySession.updateMany({
      where: { projectId, status: "running" },
      data: { status: "stopped", stoppedAt: new Date() }
    });

    const session = await prisma.discoverySession.create({
      data: { projectId, status: "running", scenario }
    });

    let sessionStatus = session;
    let workerStatus = "running";
    let workerError: string | undefined;
    try {
      const workerResponse = await fetch(`${env.workerUrl}/sessions/start`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          projectId,
          sessionId: session.id,
          url: project.url,
          scenario,
          callbackUrl: `${env.baseUrl}/api/observations`
        })
      });
      const workerPayload = await parseWorkerResponse(workerResponse);
      if (!workerResponse.ok) {
        workerStatus = "failed";
        workerError = workerPayload.error ?? JSON.stringify(workerPayload);
        sessionStatus = await prisma.discoverySession.update({
          where: { id: session.id },
          data: { status: "failed", stoppedAt: new Date() }
        });
      } else if (workerPayload.navigationStatus === "failed") {
        workerStatus = "navigation_failed";
        workerError = workerPayload.lastError;
      }
    } catch (error) {
      workerStatus = "unavailable";
      workerError = error instanceof Error ? error.message : "Worker unavailable";
      sessionStatus = await prisma.discoverySession.update({
        where: { id: session.id },
        data: { status: "failed", stoppedAt: new Date() }
      });
    }

    return NextResponse.json({ session: sessionStatus, workerStatus, workerError });
  } catch (error) {
    return handleRouteError(error);
  }
}

async function parseWorkerResponse(response: Response) {
  const text = await response.text();
  if (!text) return {} as Record<string, string | undefined>;
  try {
    return JSON.parse(text) as Record<string, string | undefined>;
  } catch {
    return { error: text };
  }
}
