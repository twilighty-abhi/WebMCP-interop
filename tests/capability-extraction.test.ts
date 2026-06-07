import { describe, expect, it } from "vitest";
import { buildCandidates } from "@/lib/capabilities/extract";

describe("capability extraction", () => {
  it("generates a create capability from click plus POST event", () => {
    const now = new Date();
    const candidates = buildCandidates([
      {
        id: "click-1",
        projectId: "project-1",
        sessionId: "session-1",
        type: "click",
        url: "https://app.example.com/customers",
        selector: "button",
        label: "Create Customer",
        method: null,
        endpoint: null,
        requestPayload: null,
        responsePayload: null,
        metadata: null,
        createdAt: now
      },
      {
        id: "request-1",
        projectId: "project-1",
        sessionId: "session-1",
        type: "fetch",
        url: "https://app.example.com/customers",
        selector: null,
        label: null,
        method: "POST",
        endpoint: "https://app.example.com/api/customers",
        requestPayload: { name: "Ada" },
        responsePayload: null,
        metadata: null,
        createdAt: new Date(now.getTime() + 500)
      }
    ]);

    expect(candidates).toHaveLength(1);
    expect(candidates[0]).toMatchObject({
      name: "create_customers",
      actionType: "create",
      endpoint: "https://app.example.com/api/customers"
    });
    expect(candidates[0].schema).toMatchObject({
      type: "object",
      properties: { name: { type: "string" } }
    });
  });

  it("ignores weak observations with no endpoint", () => {
    const candidates = buildCandidates([
      {
        id: "click-1",
        projectId: "project-1",
        sessionId: "session-1",
        type: "click",
        url: "https://app.example.com/customers",
        selector: "button",
        label: "Open menu",
        method: null,
        endpoint: null,
        requestPayload: null,
        responsePayload: null,
        metadata: null,
        createdAt: new Date()
      }
    ]);

    expect(candidates).toHaveLength(0);
  });

  it("ignores page-load API calls that are not tied to a user action", () => {
    const candidates = buildCandidates([
      {
        id: "request-1",
        projectId: "project-1",
        sessionId: "session-1",
        type: "network_request",
        url: "https://example.com",
        selector: null,
        label: null,
        method: "POST",
        endpoint: "https://example.com/analytics/bootstrap",
        requestPayload: { page: "home" },
        responsePayload: null,
        metadata: null,
        createdAt: new Date()
      }
    ]);

    expect(candidates).toHaveLength(0);
  });
});
