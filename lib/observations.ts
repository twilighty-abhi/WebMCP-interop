import type { ObservationInput } from "@/types/webmcp";
import { prisma } from "@/lib/db";

export async function recordObservation(input: ObservationInput) {
  return prisma.observationEvent.create({
    data: {
      sessionId: input.sessionId,
      projectId: input.projectId,
      type: input.type,
      url: input.url,
      selector: input.selector,
      label: input.label,
      method: input.method?.toUpperCase(),
      endpoint: input.endpoint,
      requestPayload: sanitizeJson(input.requestPayload),
      responsePayload: sanitizeJson(input.responsePayload),
      metadata: sanitizeJson(input.metadata)
    }
  });
}

export function sanitizeJson(value: unknown) {
  if (value === undefined) return undefined;
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return { raw: String(value) };
  }
}
