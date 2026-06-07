import { NextResponse } from "next/server";
import { requireProjectAccess } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { extractCapabilities } from "@/lib/capabilities/extract";
import { handleRouteError, parseJson } from "@/lib/http";
import { stopDiscoverySchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const { projectId, sessionId } = await parseJson(request, stopDiscoverySchema);
    await requireProjectAccess(projectId);
    const session = await prisma.discoverySession.update({
      where: { id: sessionId, projectId },
      data: { status: "completed", stoppedAt: new Date() }
    });

    try {
      await fetch(`${env.workerUrl}/sessions/stop`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ projectId, sessionId })
      });
    } catch {
      // The control plane still completes the session if the worker is offline.
    }

    const extraction = await extractCapabilities(projectId, sessionId);
    return NextResponse.json({ session, extraction });
  } catch (error) {
    return handleRouteError(error);
  }
}
