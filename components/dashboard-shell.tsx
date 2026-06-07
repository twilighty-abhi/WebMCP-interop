import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { Activity, Boxes, Database, Home, ShieldCheck } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { SignOutButton } from "@/components/auth/auth-buttons";

export async function DashboardShell({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <div className="min-h-screen bg-[#F7F8FA] lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-r border-line bg-white/95 px-5 py-6 backdrop-blur">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-white">
            <Boxes className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-semibold">WebMCP</p>
            <p className="text-xs text-muted">Agent-ready endpoints</p>
          </div>
        </Link>
        <nav className="mt-8 space-y-1">
          <NavLink href="/" icon={<Home className="h-4 w-4" />} label="Landing" />
          <NavLink
            href="/projects"
            icon={<Database className="h-4 w-4" />}
            label="Projects"
          />
          <NavLink
            href="/projects/new"
            icon={<Activity className="h-4 w-4" />}
            label="New project"
          />
        </nav>
        <div className="mt-8 rounded-md border border-line bg-panel p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <ShieldCheck className="h-4 w-4 text-mint" />
            Signed in
          </div>
          <p className="mt-2 truncate text-sm text-muted">
            {session.user?.email ?? session.user?.name ?? "Authenticated user"}
          </p>
          <div className="mt-4">
            <SignOutButton />
          </div>
        </div>
      </aside>
      <main className="min-w-0">{children}</main>
    </div>
  );
}

function NavLink({
  href,
  icon,
  label
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted transition hover:bg-panel hover:text-ink"
    >
      {icon}
      {label}
    </Link>
  );
}
