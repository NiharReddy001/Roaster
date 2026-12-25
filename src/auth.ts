import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { compare } from "bcryptjs";
import { and, eq, isNull } from "drizzle-orm";
import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { z } from "zod";
import { getDb } from "@/db";
import { accounts, users, verificationTokens } from "@/db/schema";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}

const credentialsSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

type DrizzleAdapterSchema = NonNullable<
  Parameters<typeof DrizzleAdapter<ReturnType<typeof getDb>>>[1]
>;

export const { handlers, auth, signIn, signOut } = NextAuth(() => ({
  trustHost: true,
  adapter: DrizzleAdapter(getDb(), {
    usersTable: users as unknown as DrizzleAdapterSchema["usersTable"],
    accountsTable: accounts as unknown as DrizzleAdapterSchema["accountsTable"],
    verificationTokensTable:
      verificationTokens as unknown as DrizzleAdapterSchema["verificationTokensTable"],
  }),
  secret:
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    (process.env.NODE_ENV !== "production"
      ? "roaster-local-dev-secret-replace-in-prod"
      : undefined),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            allowDangerousEmailAccountLinking: true,
          }),
        ]
      : []),
    Credentials({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = credentialsSchema.safeParse(rawCredentials);
        if (!parsed.success) {
          return null;
        }

        const email = parsed.data.email.toLowerCase();
        const [user] = await getDb()
          .select({
            id: users.id,
            name: users.name,
            email: users.email,
            image: users.image,
            passwordHash: users.passwordHash,
          })
          .from(users)
          .where(eq(users.email, email))
          .limit(1);

        if (!user || !user.passwordHash) {
          return null;
        }

        const valid = await compare(parsed.data.password, user.passwordHash);
        if (!valid) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const verifiedAt = new Date();
        if (user.id) {
          await getDb()
            .update(users)
            .set({ emailVerified: verifiedAt })
            .where(and(eq(users.id, user.id), isNull(users.emailVerified)));
        } else if (user.email) {
          await getDb()
            .update(users)
            .set({ emailVerified: verifiedAt })
            .where(
              and(
                eq(users.email, user.email.toLowerCase()),
                isNull(users.emailVerified)
              )
            );
        }
      }
      return true;
    },
    jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
  events: {
    async linkAccount({ user, account }) {
      if (account.provider === "google" && user.id) {
        await getDb()
          .update(users)
          .set({ emailVerified: new Date() })
          .where(and(eq(users.id, user.id), isNull(users.emailVerified)));
      }
    },
  },
}));
