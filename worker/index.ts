import http from "node:http";
import { chromium, type BrowserContext, type Page } from "playwright";

type WorkerSession = {
  projectId: string;
  sessionId: string;
  callbackUrl: string;
  url: string;
  scenario?: string;
  context: BrowserContext;
  page: Page;
  startedAt: string;
  eventCount: number;
  navigationStatus: "pending" | "loaded" | "failed";
  lastError?: string;
};

const sessions = new Map<string, WorkerSession>();
const recentErrors: string[] = [];
const port = Number(process.env.WEBMCP_WORKER_PORT ?? 8788);
const startupDelayMs = Number(process.env.WEBMCP_STARTUP_DELAY_MS ?? 1800);
const retryDelayMs = Number(process.env.WEBMCP_NAVIGATION_RETRY_DELAY_MS ?? 3500);
const navigationTimeoutMs = Number(process.env.WEBMCP_NAVIGATION_TIMEOUT_MS ?? 60000);
const navigationAttempts = Number(process.env.WEBMCP_NAVIGATION_ATTEMPTS ?? 3);
const desktopUserAgent =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";

const server = http.createServer(async (request, response) => {
  try {
    if (request.method === "POST" && request.url === "/sessions/start") {
      const body = await readJson<{
        projectId: string;
        sessionId: string;
        url: string;
        scenario?: string;
        callbackUrl: string;
      }>(request);
      const session = await startSession(body);
      sendJson(response, {
        status: "running",
        sessionId: session.sessionId,
        navigationStatus: session.navigationStatus,
        lastError: session.lastError
      });
      return;
    }

    if (request.method === "POST" && request.url === "/sessions/stop") {
      const body = await readJson<{ sessionId: string }>(request);
      await stopSession(body.sessionId);
      sendJson(response, { status: "stopped", sessionId: body.sessionId });
      return;
    }

    if (request.method === "POST" && request.url === "/sessions/retry") {
      const body = await readJson<{ sessionId: string }>(request);
      const session = sessions.get(body.sessionId);
      if (!session) {
        sendJson(response, { error: "Session not found" }, 404);
        return;
      }
      session.navigationStatus = "pending";
      const navigationStatus = await navigateSession(session);
      if (navigationStatus === "loaded") {
        await installObservers(session);
        await installScenarioOverlay(session);
        await mountScenarioOverlay(session);
        await runLocalTestSiteScenario(session);
      }
      sendJson(response, {
        status: "running",
        sessionId: session.sessionId,
        navigationStatus: session.navigationStatus,
        lastError: session.lastError
      });
      return;
    }

    sendJson(response, {
      status: "ok",
      sessions: sessions.size,
      activeSessions: Array.from(sessions.values()).map((session) => ({
        projectId: session.projectId,
        sessionId: session.sessionId,
        url: session.url,
        eventCount: session.eventCount,
        startedAt: session.startedAt,
        navigationStatus: session.navigationStatus,
        lastError: session.lastError
      })),
      recentErrors
    });
  } catch (error) {
    sendJson(
      response,
      { error: error instanceof Error ? error.message : "Worker error" },
      500
    );
  }
});

server.listen(port, () => {
  console.log(`WebMCP Playwright worker listening on http://localhost:${port}`);
});

async function startSession(input: {
  projectId: string;
  sessionId: string;
  url: string;
  scenario?: string;
  callbackUrl: string;
}) {
  await stopSessionsForProject(input.projectId);
  await stopSession(input.sessionId);

  const context = await chromium.launchPersistentContext(
    `.webmcp-sessions/${input.projectId}/${input.sessionId}`,
    {
      headless: false,
      viewport: { width: 1440, height: 960 },
      userAgent: desktopUserAgent
    }
  );
  const page = await context.newPage();
  const session: WorkerSession = {
    ...input,
    context,
    page,
    startedAt: new Date().toISOString(),
    eventCount: 0,
    navigationStatus: "pending"
  };

  sessions.set(input.sessionId, session);
  page.on("request", async (request) => {
    await postObservation(session, {
      type: "network_request",
      url: request.url(),
      method: request.method(),
      endpoint: request.url(),
      requestPayload: safePostData(request)
    });
  });

  page.on("response", async (playwrightResponse) => {
    const request = playwrightResponse.request();
    await postObservation(session, {
      type: "network_response",
      url: playwrightResponse.url(),
      method: request.method(),
      endpoint: playwrightResponse.url(),
      responsePayload: {
        status: playwrightResponse.status(),
        contentType: playwrightResponse.headers()["content-type"]
      }
    });
  });

  page.on("framenavigated", async (frame) => {
    if (frame === page.mainFrame()) {
      await postObservation(session, {
        type: "navigation",
        url: frame.url()
      });
    }
  });

  page.on("console", (message) => {
    if (message.type() === "error") {
      rememberError(session, `page console: ${message.text()}`);
    }
  });

  await navigateSession(session);
  if (session.navigationStatus === "loaded") {
    await installObservers(session);
    await installScenarioOverlay(session);
    await mountScenarioOverlay(session);
    await runLocalTestSiteScenario(session);
  }

  return session;
}

async function navigateSession(session: WorkerSession) {
  await session.page.goto("about:blank").catch(() => undefined);
  await wait(startupDelayMs);

  let lastError = "Navigation failed";
  for (let attempt = 1; attempt <= navigationAttempts; attempt += 1) {
    try {
      await session.page.goto(session.url, {
        waitUntil: "domcontentloaded",
        timeout: navigationTimeoutMs
      });
      session.navigationStatus = "loaded";
      session.lastError = undefined;
      return session.navigationStatus;
    } catch (error) {
      lastError = error instanceof Error ? error.message : "Navigation failed";
      rememberError(
        session,
        `navigation attempt ${attempt}/${navigationAttempts} failed for ${session.url}: ${lastError}`
      );

      if (attempt < navigationAttempts) {
        await wait(retryDelayMs * attempt);
        await session.page.goto("about:blank").catch(() => undefined);
        await wait(1000);
      }
    }
  }

  session.navigationStatus = "failed";
  await postObservation(session, {
    type: "navigation",
    url: session.url,
    metadata: { status: "failed", error: lastError }
  });
  return session.navigationStatus;
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function installScenarioOverlay(session: WorkerSession) {
  if (!session.scenario) return;

  await session.page.addInitScript((scenario) => {
    window.addEventListener("DOMContentLoaded", () => {
      const existing = document.getElementById("__webmcp_scenario_overlay");
      if (existing) existing.remove();

      const overlay = document.createElement("section");
      overlay.id = "__webmcp_scenario_overlay";
      overlay.setAttribute("aria-label", "WebMCP scenario guide");
      overlay.style.cssText = [
        "position:fixed",
        "right:16px",
        "bottom:16px",
        "z-index:2147483647",
        "width:360px",
        "max-width:calc(100vw - 32px)",
        "background:#101828",
        "color:white",
        "font:13px/1.45 Arial,sans-serif",
        "border-radius:8px",
        "box-shadow:0 12px 40px rgba(16,24,40,.28)",
        "padding:14px"
      ].join(";");

      overlay.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <strong style="font-size:14px">WebMCP guided discovery</strong>
          <button id="__webmcp_close_overlay" type="button" style="border:0;background:white;color:#101828;border-radius:4px;padding:2px 7px;cursor:pointer">Hide</button>
        </div>
        <p style="margin:10px 0 6px;color:#D0D5DD">Scenario</p>
        <p style="margin:0 0 10px;white-space:pre-wrap">${escapeHtml(String(scenario))}</p>
        <ol style="margin:0 0 0 18px;padding:0;color:#EAECF0">
          <li>Log in manually if the site asks.</li>
          <li>Search/select the ticket path for this scenario.</li>
          <li>Stop before final payment or irreversible booking.</li>
        </ol>
      `;

      document.body.appendChild(overlay);
      document
        .getElementById("__webmcp_close_overlay")
        ?.addEventListener("click", () => overlay.remove());
    });

    function escapeHtml(value: string) {
      return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }
  }, session.scenario);
}

async function mountScenarioOverlay(session: WorkerSession) {
  if (!session.scenario) return;
  const scenario = JSON.stringify(session.scenario);
  await session.page
    .addScriptTag({
      content: `
      (() => {
      const scenario = ${scenario};
      const existing = document.getElementById("__webmcp_scenario_overlay");
      if (existing) existing.remove();

      const overlay = document.createElement("section");
      overlay.id = "__webmcp_scenario_overlay";
      overlay.setAttribute("aria-label", "WebMCP scenario guide");
      overlay.style.cssText = [
        "position:fixed",
        "right:16px",
        "bottom:16px",
        "z-index:2147483647",
        "width:360px",
        "max-width:calc(100vw - 32px)",
        "background:#101828",
        "color:white",
        "font:13px/1.45 Arial,sans-serif",
        "border-radius:8px",
        "box-shadow:0 12px 40px rgba(16,24,40,.28)",
        "padding:14px"
      ].join(";");
      overlay.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
          '<strong style="font-size:14px">WebMCP guided discovery</strong>' +
          '<button id="__webmcp_close_overlay" type="button" style="border:0;background:white;color:#101828;border-radius:4px;padding:2px 7px;cursor:pointer">Hide</button>' +
        '</div>' +
        '<p style="margin:10px 0 6px;color:#D0D5DD">Scenario</p>' +
        '<p style="margin:0 0 10px;white-space:pre-wrap">' + escapeHtml(String(scenario)) + '</p>';
      document.body.appendChild(overlay);
      document
        .getElementById("__webmcp_close_overlay")
        ?.addEventListener("click", () => overlay.remove());

      function escapeHtml(value: string) {
        return value
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#039;");
      }
      })();
      `
    })
    .catch((error) => rememberError(session, `overlay mount failed: ${error.message}`));
}

async function runLocalTestSiteScenario(session: WorkerSession) {
  if (!isLocalTestSite(session.url)) return;
  if (process.env.WEBMCP_AUTO_TEST_SITE === "false") return;

  const page = session.page;
  await wait(1200);
  try {
    await page.getByPlaceholder("Name or company").fill("Asha");
    await wait(500);
    await page.locator("select").first().selectOption("Gold");
    await wait(500);
    await page.getByRole("button", { name: /apply filters/i }).click();
    await wait(1200);

    await page.getByRole("button", { name: /new customer/i }).click();
    await wait(700);
    await page.getByLabel("Name").fill("Priya Shah");
    await page.getByLabel("Email").fill("priya@example.com");
    await page.getByLabel("Company").fill("Vertex Demo Co");
    await page.getByLabel("Tier").selectOption("Platinum");
    await wait(500);
    await page.getByRole("button", { name: /save customer/i }).click();
    await wait(1400);

    await page.getByRole("button", { name: /create order/i }).click();
    await wait(1000);
    await page.getByTitle("Pack order").first().click();
    await wait(1000);
    await page.getByRole("button", { name: /open ticket/i }).click();
    await wait(1000);
    await page.getByRole("button", { name: /export/i }).click();
    await wait(1000);
  } catch (error) {
    rememberError(
      session,
      `local test-site automation failed: ${
        error instanceof Error ? error.message : "unknown error"
      }`
    );
  }
}

function isLocalTestSite(url: string) {
  try {
    const parsed = new URL(url);
    return (
      parsed.pathname.replace(/\/$/, "") === "/test-site" &&
      ["localhost", "127.0.0.1", "::1"].includes(parsed.hostname)
    );
  } catch {
    return false;
  }
}

async function stopSession(sessionId: string) {
  const session = sessions.get(sessionId);
  if (!session) return;
  await session.context.close();
  sessions.delete(sessionId);
}

async function stopSessionsForProject(projectId: string) {
  const projectSessions = Array.from(sessions.values()).filter(
    (session) => session.projectId === projectId
  );
  for (const session of projectSessions) {
    await stopSession(session.sessionId);
  }
}

async function installObservers(session: WorkerSession) {
  await session.page.exposeFunction("__webmcpRecord", async (event: unknown) => {
    await postObservation(session, event as Record<string, unknown>);
  });

  const observerScript = `
    (() => {
      if (window.__webmcpObserversInstalled) return;
      window.__webmcpObserversInstalled = true;

      const getSelector = (element) => {
        if (element.id) return "#" + element.id;
        const name = element.getAttribute("name");
        if (name) return element.tagName.toLowerCase() + "[name=\\"" + name + "\\"]";
        const aria = element.getAttribute("aria-label");
        if (aria) return element.tagName.toLowerCase() + "[aria-label=\\"" + aria + "\\"]";
        return element.tagName.toLowerCase();
      };

      const getLabel = (element) =>
        element.innerText ||
        element.getAttribute("aria-label") ||
        element.getAttribute("title") ||
        element.getAttribute("name") ||
        "";

      const normalizeBody = (body) => {
        if (!body) return undefined;
        if (typeof body !== "string") return String(body).slice(0, 5000);
        try {
          return JSON.parse(body);
        } catch {
          return body.slice(0, 5000);
        }
      };

      document.addEventListener("click", (event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        window.__webmcpRecord?.({
          type: "click",
          url: location.href,
          selector: getSelector(target),
          label: getLabel(target).trim().slice(0, 160)
        });
      }, true);

      document.addEventListener("submit", (event) => {
        const form = event.target;
        if (!(form instanceof HTMLFormElement)) return;
        const data = Object.fromEntries(new FormData(form).entries());
        window.__webmcpRecord?.({
          type: "form_submit",
          url: location.href,
          selector: getSelector(form),
          label: getLabel(form).trim().slice(0, 160),
          requestPayload: data
        });
      }, true);

      document.addEventListener("change", (event) => {
        const target = event.target;
        if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) return;
        window.__webmcpRecord?.({
          type: "input_change",
          url: location.href,
          selector: getSelector(target),
          label: getLabel(target).trim().slice(0, 160),
          metadata: { inputType: target.type }
        });
      }, true);

      const originalFetch = window.fetch;
      window.fetch = async (...args) => {
        const [resource, init] = args;
        const endpoint =
          typeof resource === "string"
            ? resource
            : resource instanceof URL
              ? resource.toString()
              : resource.url;
        window.__webmcpRecord?.({
          type: "fetch",
          url: location.href,
          endpoint: new URL(endpoint, location.href).toString(),
          method: init?.method || "GET",
          requestPayload: normalizeBody(init?.body)
        });
        return originalFetch(...args);
      };

      const originalOpen = XMLHttpRequest.prototype.open;
      const originalSend = XMLHttpRequest.prototype.send;
      XMLHttpRequest.prototype.open = function (method, url, async = true, username, password) {
        this.__webmcp = { method, url };
        return originalOpen.call(this, method, url, async, username, password);
      };
      XMLHttpRequest.prototype.send = function (body) {
        window.__webmcpRecord?.({
          type: "xhr",
          url: location.href,
          endpoint: this.__webmcp?.url ? new URL(this.__webmcp.url, location.href).toString() : undefined,
          method: this.__webmcp?.method,
          requestPayload: normalizeBody(body)
        });
        return originalSend.call(this, body);
      };
    })();
  `;

  await session.page.addInitScript({ content: observerScript });
  await session.page
    .addScriptTag({ content: observerScript })
    .catch((error) =>
      rememberError(session, `current page observer install failed: ${error.message}`)
    );
}

async function postObservation(
  session: WorkerSession,
  event: Record<string, unknown>
) {
  const payload = {
    sessionId: session.sessionId,
    projectId: session.projectId,
    metadata: session.scenario ? { scenario: session.scenario } : undefined,
    ...event
  };

  try {
    const response = await fetch(session.callbackUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      rememberError(
        session,
        `observation POST failed ${response.status}: ${await response.text()}`
      );
      return;
    }
    session.eventCount += 1;
  } catch (error) {
    rememberError(
      session,
      error instanceof Error ? error.message : "observation POST failed"
    );
  }
}

function safePostData(request: import("playwright").Request) {
  try {
    return request.postDataJSON();
  } catch {
    return request.postData();
  }
}

async function readJson<T>(request: http.IncomingMessage): Promise<T> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function sendJson(
  response: http.ServerResponse,
  payload: unknown,
  statusCode = 200
) {
  response.writeHead(statusCode, { "content-type": "application/json" });
  response.end(JSON.stringify(payload));
}

function rememberError(session: WorkerSession | undefined, message: string) {
  if (session) session.lastError = message;
  recentErrors.unshift(message);
  recentErrors.splice(10);
  console.error(`[webmcp-worker] ${message}`);
}

declare global {
  interface Window {
    __webmcpRecord?: (event: unknown) => void;
    __webmcpObserversInstalled?: boolean;
  }

  interface XMLHttpRequest {
    __webmcp?: { method: string; url: string | URL };
  }
}
