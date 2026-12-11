import { and, eq, gt } from "drizzle-orm";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/db";
import { users, verificationTokens } from "@/db/schema";
import { hashVerificationToken } from "@/lib/verification";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawToken = searchParams.get("token")?.trim();

  if (!rawToken) {
    return NextResponse.redirect(new URL("/login?verifyError=invalid", request.url));
  }

  const tokenHash = hashVerificationToken(rawToken);
  const now = new Date();

  const [record] = await db
    .select({
      identifier: verificationTokens.identifier,
    })
    .from(verificationTokens)
    .where(
      and(
        eq(verificationTokens.token, tokenHash),
        gt(verificationTokens.expires, now)
      )
    )
    .limit(1);

  if (!record) {
    return NextResponse.redirect(new URL("/login?verifyError=invalid", request.url));
  }

  await db
    .update(users)
    .set({ emailVerified: now })
    .where(eq(users.email, record.identifier));

  await db
    .delete(verificationTokens)
    .where(eq(verificationTokens.identifier, record.identifier));

  const session = await auth();
  const target = session?.user?.id ? "/dashboard?verified=1" : "/login?verified=1";
  return NextResponse.redirect(new URL(target, request.url));
}
