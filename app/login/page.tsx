import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { Boxes } from "lucide-react";
import { SignInButton } from "@/components/auth/auth-buttons";
import { authOptions, isGoogleAuthConfigured } from "@/lib/auth";

export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/projects");

  const googleReady = isGoogleAuthConfigured();

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F9FB] px-6 py-12">
      <div className="w-full max-w-md rounded-lg border border-[#E4E8EF] bg-white p-8 shadow-soft">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink text-white">
            <Boxes className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold">WebMCP</span>
        </Link>
        <h1 className="mt-8 text-3xl font-semibold tracking-normal">
          Sign in to your dashboard
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Use Google SSO to manage website connections, discovery sessions, and
          generated MCP endpoints.
        </p>
        <div className="mt-8">
          {googleReady ? (
            <SignInButton provider="google" />
          ) : (
            <div className="space-y-4">
              <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                Google SSO is ready to use once `GOOGLE_CLIENT_ID`,
                `GOOGLE_CLIENT_SECRET`, and `NEXTAUTH_SECRET` are set. Local
                development fallback is enabled for this machine.
              </div>
              <SignInButton provider="local-dev">Continue in local dev</SignInButton>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
