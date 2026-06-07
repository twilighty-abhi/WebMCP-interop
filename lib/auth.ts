import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/db";

const hasGoogleCredentials = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);

export const authOptions: NextAuthOptions = {
  providers: [
    ...(hasGoogleCredentials
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!
          })
        ]
      : [
          CredentialsProvider({
            id: "local-dev",
            name: "Local development",
            credentials: {},
            async authorize() {
              if (process.env.NODE_ENV === "production") return null;
              return {
                id: "local-dev",
                name: "Local WebMCP User",
                email: "local@webmcp.dev"
              };
            }
          })
        ])
  ],
  pages: {
    signIn: "/login"
  },
  callbacks: {
    async session({ session }) {
      return session;
    }
  }
};

export function isGoogleAuthConfigured() {
  return hasGoogleCredentials;
}

export class AuthenticationError extends Error {
  constructor() {
    super("Authentication required");
  }
}

export class ProjectAccessError extends Error {
  constructor() {
    super("Project not found");
  }
}

export async function requireCurrentUserEmail() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!email) throw new AuthenticationError();
  return email;
}

export async function requireProjectAccess(projectId: string) {
  const ownerEmail = await requireCurrentUserEmail();
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerEmail },
    select: { id: true }
  });
  if (!project) throw new ProjectAccessError();
  return ownerEmail;
}
