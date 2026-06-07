import type {
  CapabilityActionType,
  ObservationEvent
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { normalizeCapabilitiesWithAi } from "@/lib/openai";
import { sanitizeJson } from "@/lib/observations";
import type { CapabilityCandidate, JsonObject } from "@/types/webmcp";

type Event = ObservationEvent;

const CRUD_BY_METHOD: Record<string, CapabilityActionType> = {
  POST: "create",
  GET: "read",
  PUT: "update",
  PATCH: "update",
  DELETE: "delete"
};

export async function extractCapabilities(projectId: string, sessionId?: string) {
  const events = await prisma.observationEvent.findMany({
    where: { projectId, ...(sessionId ? { sessionId } : {}) },
    orderBy: { createdAt: "asc" }
  });

  const deterministic = buildCandidates(events);
  const normalized = await normalizeCapabilitiesWithAi(deterministic);

  const capabilities = [];
  for (const candidate of normalized) {
    const capability = await prisma.capability.upsert({
      where: {
        projectId_name: {
          projectId,
          name: candidate.name
        }
      },
      update: {
        description: candidate.description,
        actionType: candidate.actionType,
        endpoint: candidate.endpoint,
        metadata: sanitizeJson(candidate.metadata)
      },
      create: {
        projectId,
        name: candidate.name,
        description: candidate.description,
        actionType: candidate.actionType,
        endpoint: candidate.endpoint,
        metadata: sanitizeJson(candidate.metadata)
      }
    });

    await prisma.tool.upsert({
      where: { capabilityId: capability.id },
      update: {
        name: candidate.name,
        schema: sanitizeJson(candidate.schema)
      },
      create: {
        capabilityId: capability.id,
        name: candidate.name,
        schema: sanitizeJson(candidate.schema)
      }
    });

    capabilities.push(capability);
  }

  return {
    generated: capabilities.length,
    capabilities,
    graph: buildGraph(normalized)
  };
}

export function buildCandidates(events: Event[]): CapabilityCandidate[] {
  const candidates = new Map<string, CapabilityCandidate>();
  const actions = events.filter((event) =>
    ["click", "form_submit"].includes(event.type)
  );
  const networkEvents = events.filter((event) =>
    ["fetch", "xhr", "network_request"].includes(event.type)
  );

  for (const network of networkEvents) {
    if (!network.endpoint || !network.method) continue;
    const method = network.method.toUpperCase();
    const nearbyAction = findNearbyAction(actions, network);
    if (!nearbyAction) continue;
    if (!isCapabilityRequest(network.endpoint, method, nearbyAction?.label)) {
      continue;
    }
    const actionType = inferActionType(method, network.endpoint);
    const entity = inferEntity(network.endpoint, nearbyAction?.label);
    const name = toToolName(actionType, entity);
    const description = describeCapability(actionType, entity, nearbyAction?.label);

    candidates.set(`${method}:${network.endpoint}:${name}`, {
      name,
      description,
      actionType,
      endpoint: network.endpoint,
      method,
      entity,
      schema: inferJsonSchema(network.requestPayload),
      metadata: {
        source: "deterministic",
        label: nearbyAction?.label,
        selector: nearbyAction?.selector,
        url: network.url,
        replay: {
          strategy: "api",
          method,
          endpoint: network.endpoint,
          requestPayload: network.requestPayload
        }
      }
    });
  }

  return Array.from(candidates.values()).filter((candidate) =>
    hasUsefulEvidence(candidate)
  );
}

function isCapabilityRequest(
  endpoint: string,
  method: string,
  label?: string | null
) {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) return true;
  const lowerEndpoint = endpoint.toLowerCase();
  if (lowerEndpoint.includes("/api/")) return true;
  if (lowerEndpoint.includes("export") || lowerEndpoint.includes("download")) {
    return true;
  }
  if (
    method !== "GET" &&
    label &&
    /(create|new|add|update|edit|delete|export|download)/i.test(label)
  ) {
    return true;
  }
  return false;
}

function inferActionType(method: string, endpoint: string): CapabilityActionType {
  const lowerEndpoint = endpoint.toLowerCase();
  if (lowerEndpoint.includes("export") || lowerEndpoint.includes("download")) {
    return "export";
  }
  return CRUD_BY_METHOD[method] ?? "custom";
}

function findNearbyAction(actions: Event[], network: Event) {
  const networkTime = network.createdAt.getTime();
  return actions
    .filter((event) => Math.abs(networkTime - event.createdAt.getTime()) < 10000)
    .at(-1);
}

function inferEntity(endpoint: string, label?: string | null) {
  const endpointPart = endpoint
    .split("?")[0]
    .split("/")
    .filter(Boolean)
    .filter((part) => !/^\d+$/.test(part) && !part.startsWith(":"))
    .at(-1);
  const labelEntity = label?.replace(/^(create|new|add|update|edit|delete)\s+/i, "");
  return slugWords(endpointPart || labelEntity || "workflow");
}

function toToolName(actionType: CapabilityActionType, entity: string) {
  return `${actionType}_${entity}`.replace(/_+/g, "_");
}

function describeCapability(
  actionType: CapabilityActionType,
  entity: string,
  label?: string | null
) {
  const readable = entity.replace(/_/g, " ");
  if (label) return `${capitalize(actionType)} ${readable} from "${label}" workflow`;
  return `${capitalize(actionType)} ${readable}`;
}

function inferJsonSchema(payload: unknown): JsonObject {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { type: "object", properties: {}, additionalProperties: true };
  }

  const properties: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    properties[key] = { type: inferJsonType(value) };
  }

  return {
    type: "object",
    properties,
    additionalProperties: true
  };
}

function inferJsonType(value: unknown) {
  if (Array.isArray(value)) return "array";
  if (value === null) return "string";
  const type = typeof value;
  if (["string", "number", "boolean", "object"].includes(type)) return type;
  return "string";
}

function hasUsefulEvidence(candidate: CapabilityCandidate) {
  return Boolean(candidate.endpoint && candidate.metadata?.replay);
}

function buildGraph(candidates: CapabilityCandidate[]) {
  const groups = new Map<string, CapabilityCandidate[]>();
  for (const candidate of candidates) {
    groups.set(candidate.entity, [...(groups.get(candidate.entity) ?? []), candidate]);
  }

  return Array.from(groups.entries()).map(([entity, capabilities]) => ({
    entity,
    capabilities: capabilities.map((capability) => ({
      name: capability.name,
      actionType: capability.actionType,
      endpoint: capability.endpoint
    }))
  }));
}

function slugWords(value: string) {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "workflow";
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
