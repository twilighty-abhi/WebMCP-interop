import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  Check,
  ChevronRight,
  Globe,
  Network,
  Sparkles,
  Wand2
} from "lucide-react";

const examples = [
  "create_customer()",
  "create_invoice()",
  "export_report()",
  "refund_order()"
];

const reasons = [
  ["No Code Changes", "Works with existing applications."],
  ["Hosted MCP Endpoints", "No MCP infrastructure to manage."],
  ["Legacy Software Compatible", "Works with internal tools and older systems."],
  ["Agent-Ready", "Compatible with the emerging MCP ecosystem."],
  ["Fast Setup", "Minutes instead of weeks."]
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#F7F9FB] text-ink">
      <PublicNav />
      <section className="border-b border-[#E4E8EF] px-6">
        <div className="mx-auto grid min-h-[calc(100vh-76px)] max-w-6xl items-center gap-10 py-16 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E4E8EF] bg-white px-3 py-1 text-sm text-muted shadow-sm">
              <Sparkles className="h-4 w-4 text-mint" />
              Infrastructure for the agent web
            </div>
            <h1 className="mt-6 max-w-4xl text-5xl font-semibold leading-[1.02] tracking-normal text-ink md:text-7xl">
              Turn Any Website Into an MCP Endpoint
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
              Connect a website. Discover its capabilities. Instantly expose
              AI-ready tools through a hosted MCP endpoint.
            </p>
            <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
              No code changes. No MCP implementation. No custom integrations.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white transition hover:bg-black"
              >
                Get Early Access
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="mailto:founders@webmcp.dev?subject=WebMCP%20demo"
                className="inline-flex h-12 items-center justify-center rounded-md border border-[#D8DEE8] bg-white px-5 text-sm font-semibold text-ink transition hover:bg-[#EEF3F7]"
              >
                Book a Demo
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="rounded-lg border border-[#E4E8EF] bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between border-b border-line pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#E8F5F2] text-mint">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">CRM Dashboard</p>
                    <p className="text-xs text-muted">Human website</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted" />
              </div>
              <div className="grid gap-3 py-5">
                <FlowStep label="Website" value="Existing app" />
                <FlowStep label="WebMCP" value="Discovery + tools" active />
                <FlowStep label="AI Agents" value="Hosted MCP endpoint" />
              </div>
              <div className="rounded-md bg-ink p-4 font-mono text-sm text-white">
                {examples.map((example) => (
                  <p key={example}>{example}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <LandingSection eyebrow="Agent web" title="The Agent Web Needs Infrastructure">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="text-lg leading-8 text-muted">
            <p>Millions of websites were built for humans.</p>
            <p className="mt-4">AI agents need structured tools.</p>
            <p className="mt-4">
              Today, making software AI-accessible requires APIs, MCP servers,
              and custom integrations.
            </p>
            <p className="mt-4 font-medium text-ink">
              WebMCP bridges the gap automatically.
            </p>
          </div>
          <div className="flex items-center justify-center rounded-lg border border-[#E4E8EF] bg-white p-8">
            <div className="flex flex-wrap items-center justify-center gap-3 text-sm font-semibold text-ink">
              <Pill>Website</Pill>
              <ArrowRight className="h-4 w-4 text-muted" />
              <Pill>WebMCP</Pill>
              <ArrowRight className="h-4 w-4 text-muted" />
              <Pill>AI Agents</Pill>
            </div>
          </div>
        </div>
      </LandingSection>

      <LandingSection eyebrow="Problem" title="Most Software Is Invisible To AI">
        <div className="grid gap-6 md:grid-cols-2">
          <p className="text-lg leading-8 text-muted">
            Companies want AI agents to interact with their products. But
            enabling AI usually means building APIs, implementing MCP servers,
            maintaining integrations, and updating schemas and documentation.
          </p>
          <p className="text-lg leading-8 text-muted">
            Most companies will never invest the engineering effort. As a
            result, the majority of the web remains inaccessible to AI agents.
          </p>
        </div>
      </LandingSection>

      <LandingSection eyebrow="Solution" title="Connect Once. Expose Everywhere.">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            "Connect your application.",
            "Discover actions and workflows.",
            "Generate tools automatically.",
            "Expose a secure MCP endpoint."
          ].map((item, index) => (
            <div key={item} className="rounded-md border border-[#E4E8EF] bg-white p-5">
              <span className="text-sm font-semibold text-mint">0{index + 1}</span>
              <p className="mt-3 text-sm leading-6 text-muted">{item}</p>
            </div>
          ))}
        </div>
      </LandingSection>

      <LandingSection eyebrow="How it works" title="From Browser Workflows To Tools">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <HowCard title="Connect Your Website" copy="Add a URL and authenticate." />
          <HowCard title="Discover Capabilities" copy="WebMCP observes forms, actions, workflows, and API calls." />
          <HowCard title="Generate Tools" copy="Actions become structured MCP tools." />
          <HowCard title="Connect Any Agent" copy="Claude, ChatGPT, Codex, Cursor, Windsurf, and MCP-compatible clients can interact." />
        </div>
      </LandingSection>

      <LandingSection eyebrow="Example" title="Before and After">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-md border border-[#E4E8EF] bg-white p-6">
            <p className="text-sm font-semibold text-muted">Before</p>
            <h3 className="mt-3 text-2xl font-semibold">CRM Dashboard</h3>
            <p className="mt-3 text-muted">Only humans can use it.</p>
          </div>
          <div className="rounded-md border border-[#D7E9E5] bg-[#F2FBF8] p-6">
            <p className="text-sm font-semibold text-mint">After</p>
            <h3 className="mt-3 text-2xl font-semibold">CRM Dashboard → WebMCP</h3>
            <div className="mt-4 grid gap-2 font-mono text-sm text-ink">
              {["create_customer()", "update_customer()", "delete_customer()", "export_customers()"].map((tool) => (
                <span key={tool}>{tool}</span>
              ))}
            </div>
          </div>
        </div>
      </LandingSection>

      <LandingSection eyebrow="Why WebMCP" title="Built For Existing Software">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {reasons.map(([title, copy]) => (
            <div key={title} className="rounded-md border border-[#E4E8EF] bg-white p-5">
              <Check className="h-5 w-5 text-mint" />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{copy}</p>
            </div>
          ))}
        </div>
      </LandingSection>

      <section className="px-6 py-20">
        <div className="mx-auto max-w-4xl rounded-lg border border-[#E4E8EF] bg-white p-8 text-center shadow-soft">
          <Wand2 className="mx-auto h-8 w-8 text-mint" />
          <h2 className="mt-5 text-4xl font-semibold tracking-normal">
            Ready to make your software agent-ready?
          </h2>
          <p className="mt-4 text-lg text-muted">
            Get early access to WebMCP.
          </p>
          <div className="mt-7">
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white"
            >
              Get Early Access
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function PublicNav() {
  return (
    <header className="sticky top-0 z-20 border-b border-[#E4E8EF] bg-[#F7F9FB]/90 px-6 backdrop-blur">
      <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-white">
            <Boxes className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold">WebMCP</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-muted md:flex">
          <a href="#problem">Problem</a>
          <a href="#solution">Solution</a>
          <a href="#how-it-works">How it works</a>
        </nav>
        <Link
          href="/login"
          className="inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-semibold text-white"
        >
          Get Early Access
        </Link>
      </div>
    </header>
  );
}

function LandingSection({
  eyebrow,
  title,
  children
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  const id = eyebrow.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <section id={id} className="border-b border-[#E4E8EF] px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-mint">
          {eyebrow}
        </p>
        <h2 className="mt-3 max-w-3xl text-4xl font-semibold tracking-normal text-ink">
          {title}
        </h2>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

function FlowStep({
  label,
  value,
  active
}: {
  label: string;
  value: string;
  active?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-md border border-line bg-panel px-4 py-3">
      <div>
        <p className="text-xs font-semibold uppercase text-muted">{label}</p>
        <p className="mt-1 text-sm font-semibold">{value}</p>
      </div>
      <Network className={active ? "h-5 w-5 text-mint" : "h-5 w-5 text-muted"} />
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-[#E4E8EF] bg-[#F7F9FB] px-4 py-2">
      {children}
    </span>
  );
}

function HowCard({ title, copy }: { title: string; copy: string }) {
  return (
    <div className="rounded-md border border-[#E4E8EF] bg-white p-5">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-muted">{copy}</p>
    </div>
  );
}
