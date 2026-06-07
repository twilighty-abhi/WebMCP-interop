# WebMCP

## Overview
WebMCP is a discovery and tool-generation app that observes workflows in existing websites, admin dashboards, and internal tools, then turns those observed workflows into MCP-compatible tool endpoints. It includes a local test website with realistic UI controls so the full discovery-to-generation flow can be tested safely.

## Problem Statement
Many teams already have useful business workflows inside web apps, but AI agents cannot reliably use those workflows without structured tools. Manually turning every dashboard action into an API/tool definition is slow, repetitive, and easy to get wrong.

## Solution
WebMCP opens a target website in a Playwright-powered browser, records user actions and network calls, extracts meaningful capabilities from the observed workflow, and exposes generated tools through a project-scoped MCP endpoint. The app also includes authentication-aware project isolation so each user only sees their own projects and generated data.

## Features
- Project-scoped website discovery with a visible Playwright browser worker.
- Observation capture for navigation, clicks, forms, fetch/XHR calls, and network requests/responses.
- Capability extraction that creates tool definitions from observed workflows.
- MCP endpoint generation secured by per-project tokens.
- User-specific project ownership and access checks.
- Built-in `/test-site` demo target with search, filters, customer creation, order updates, tickets, exports, and mock APIs.
- Dashboard views for discovery sessions, observation events, capability graphs, tool inspection, and execution logs.

## Tech Stack
- Frontend: Next.js 15 App Router, React 19, Tailwind CSS, lucide-react
- Backend: Next.js API routes, Playwright worker service, MCP SDK
- Database: PostgreSQL with Prisma
- APIs: OpenAI API for capability normalization, local mock APIs for testing
- Hosting: Next.js app, standalone Playwright worker, Cloudflare Worker configuration included

## Codex / OpenAI Usage
Codex and OpenAI tools were used throughout the build for:

- Ideation: shaping the WebMCP concept and defining the discovery workflow.
- Architecture planning: separating the Next.js control plane from the Playwright worker.
- Code generation: building API routes, Prisma schema updates, UI components, worker logic, and the local test site.
- Debugging: identifying shared-user data issues, worker navigation problems, stale session handling, and browser observer injection bugs.
- Testing: running TypeScript checks, unit tests, HTTP smoke tests, and Playwright browser verification.
- Documentation: generating this README and explaining how to run and test the app.
- API integration: wiring OpenAI-assisted capability normalization and MCP endpoint metadata.

## Demo
Add your demo or pitch video link here.

## Screenshots
Add screenshots of your project here.

Suggested screenshots:
- Project dashboard
- Discovery session viewer
- Capability graph
- Tool inspector
- Built-in `/test-site` demo page

## How to Run Locally

```bash
git clone <repo-url>
cd <project-folder>
npm install
copy .env.example .env
npm run prisma:generate
npx prisma migrate deploy
npm run dev
```

In a second terminal, start the discovery worker:

```bash
npm run worker:dev
```

Open the app:

```bash
http://localhost:3000
```

For the safest demo target, create a project with:

```bash
http://localhost:3000/test-site
```

Use this scenario:

```text
Search customers, create a new customer, update an order, open a support ticket, and export a report.
```

Then click `Start`, wait for the browser workflow, click `Stop`, and click `Generate`.
