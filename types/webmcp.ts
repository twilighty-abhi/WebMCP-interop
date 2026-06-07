import type {
  CapabilityActionType,
  ObservationType
} from "@prisma/client";

export type JsonObject = Record<string, unknown>;

export type ObservationInput = {
  sessionId: string;
  projectId: string;
  type: ObservationType;
  url?: string;
  selector?: string;
  label?: string;
  method?: string;
  endpoint?: string;
  requestPayload?: unknown;
  responsePayload?: unknown;
  metadata?: JsonObject;
};

export type CapabilityCandidate = {
  name: string;
  description: string;
  actionType: CapabilityActionType;
  endpoint?: string;
  method?: string;
  entity: string;
  schema: JsonObject;
  metadata: JsonObject;
};

export type ExecutionResult = {
  status: "success" | "failed";
  data?: unknown;
  message: string;
};
