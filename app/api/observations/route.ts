import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { handleRouteError, parseJson } from "@/lib/http";
import { recordObservation } from "@/lib/observations";
import { observationSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const input = await parseJson(request, observationSchema);
    const session = await prisma.discoverySession.findFirst({
      where: { id: input.sessionId, projectId: input.projectId },
      select: { id: true }
    });
    if (!session) {
      return NextResponse.json({ status: "ignored", reason: "session_not_found" }, { status: 202 });
    }
    const event = await recordObservation(input);
    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
