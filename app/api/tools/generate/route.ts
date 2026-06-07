import { NextResponse } from "next/server";
import { requireProjectAccess } from "@/lib/auth";
import { extractCapabilities } from "@/lib/capabilities/extract";
import { handleRouteError, parseJson } from "@/lib/http";
import { generateToolsSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const { projectId, sessionId } = await parseJson(request, generateToolsSchema);
    await requireProjectAccess(projectId);
    const result = await extractCapabilities(projectId, sessionId);
    return NextResponse.json(result);
  } catch (error) {
    return handleRouteError(error);
  }
}
