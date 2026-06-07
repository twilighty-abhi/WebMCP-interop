import { NextResponse } from "next/server";
import { requireCurrentUserEmail } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleRouteError, parseJson } from "@/lib/http";
import { createProjectSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const ownerEmail = await requireCurrentUserEmail();
    const input = await parseJson(request, createProjectSchema);
    const project = await prisma.project.create({
      data: { ...input, ownerEmail }
    });
    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
