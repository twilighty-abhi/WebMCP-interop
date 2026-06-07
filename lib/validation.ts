import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().trim().min(2).max(120),
  url: z.string().trim().url()
});

export const projectIdSchema = z.object({
  projectId: z.string().min(1)
});

export const startDiscoverySchema = z.object({
  projectId: z.string().min(1),
  scenario: z.string().trim().max(2000).optional()
});

export const stopDiscoverySchema = z.object({
  projectId: z.string().min(1),
  sessionId: z.string().min(1)
});

export const generateToolsSchema = z.object({
  projectId: z.string().min(1),
  sessionId: z.string().min(1).optional()
});

export const executeToolSchema = z.object({
  projectId: z.string().min(1),
  toolName: z.string().min(1),
  input: z.unknown().optional()
});

export const observationSchema = z.object({
  sessionId: z.string().min(1),
  projectId: z.string().min(1),
  type: z.enum([
    "click",
    "form_submit",
    "input_change",
    "navigation",
    "fetch",
    "xhr",
    "network_request",
    "network_response"
  ]),
  url: z.string().optional(),
  selector: z.string().optional(),
  label: z.string().optional(),
  method: z.string().optional(),
  endpoint: z.string().optional(),
  requestPayload: z.unknown().optional(),
  responsePayload: z.unknown().optional(),
  metadata: z.record(z.unknown()).optional()
});
