import OpenAI from "openai";
import { env } from "@/lib/env";
import type { CapabilityCandidate } from "@/types/webmcp";

const client = env.openAiApiKey
  ? new OpenAI({ apiKey: env.openAiApiKey })
  : null;

export async function normalizeCapabilitiesWithAi(
  candidates: CapabilityCandidate[]
) {
  if (!client || candidates.length === 0) return candidates;

  const response = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    temperature: 0.1,
    messages: [
      {
        role: "system",
        content:
          "Normalize observed admin-dashboard workflows into MCP tool definitions. Return strict JSON array only."
      },
      {
        role: "user",
        content: JSON.stringify({
          instructions: {
            keepCount: true,
            fields: [
              "name",
              "description",
              "actionType",
              "endpoint",
              "method",
              "entity",
              "schema",
              "metadata"
            ],
            nameStyle: "snake_case tool-safe verb_entity"
          },
          candidates
        })
      }
    ],
    response_format: { type: "json_object" }
  });

  const content = response.choices[0]?.message.content;
  if (!content) return candidates;

  try {
    const parsed = JSON.parse(content) as {
      capabilities?: CapabilityCandidate[];
    };
    return parsed.capabilities?.length ? parsed.capabilities : candidates;
  } catch {
    return candidates;
  }
}
