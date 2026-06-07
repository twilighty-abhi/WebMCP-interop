import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { ZodError, z } from "zod";
import { AuthenticationError, ProjectAccessError } from "@/lib/auth";

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export async function parseJson<T extends z.ZodTypeAny>(
  request: Request,
  schema: T
): Promise<z.infer<T>> {
  try {
    const body = await request.json();
    return schema.parse(body);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new RequestValidationError(error.flatten());
    }
    throw new RequestValidationError("Invalid JSON request body");
  }
}

export class RequestValidationError extends Error {
  constructor(public details: unknown) {
    super("Request validation failed");
  }
}

export function handleRouteError(error: unknown) {
  if (error instanceof RequestValidationError) {
    return jsonError(error.message, 422, error.details);
  }
  if (error instanceof AuthenticationError) {
    return jsonError(error.message, 401);
  }
  if (error instanceof ProjectAccessError) {
    return jsonError(error.message, 404);
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2025"
  ) {
    return jsonError("Resource not found", 404);
  }

  console.error(error);
  return jsonError("Internal server error", 500);
}
