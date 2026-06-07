"use client";

import { signIn, signOut } from "next-auth/react";
import { LogIn, LogOut } from "lucide-react";

export function SignInButton({
  provider = "google",
  children = "Continue with Google"
}: {
  provider?: string;
  children?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => signIn(provider, { callbackUrl: "/projects" })}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-5 text-sm font-semibold text-white transition hover:bg-black"
    >
      <LogIn className="h-4 w-4" />
      {children}
    </button>
  );
}

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="inline-flex h-9 items-center gap-2 rounded-md border border-line bg-white px-3 text-sm font-semibold text-muted transition hover:bg-panel hover:text-ink"
    >
      <LogOut className="h-4 w-4" />
      Sign out
    </button>
  );
}
