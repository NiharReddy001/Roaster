import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getRedis } from "@/lib/redis";
import { issueVerificationToken } from "@/lib/verification";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json(
      { error: "UNAUTHORIZED", message: "Log in to verify your email." },
      { status: 401 }
    );
  }

  const [userRow] = await db
    .select({
      id: users.id,
      email: users.email,
      emailVerified: users.emailVerified,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (!userRow) {
    return Response.json(
      { error: "UNAUTHORIZED", message: "Session is invalid. Log in again." },
      { status: 401 }
    );
  }

  if (userRow.emailVerified) {
    return Response.json({ alreadyVerified: true }, { status: 200 });
  }

  try {
    const cooldownKey = `verify:cooldown:${userRow.id}`;
    const existing = await getRedis().get<string>(cooldownKey);
    if (existing) {
      return Response.json(
        {
          error: "RATE_LIMITED",
          message: "Verification link was just issued. Wait 30 seconds before retrying.",
        },
        { status: 429 }
      );
    }
    await getRedis().set(cooldownKey, "1", { ex: 30 });
  } catch {
    // Non-fatal if Redis cooldown check fails
  }

  const { deliveredViaEmail } = await issueVerificationToken(userRow.email);
  return Response.json(
    { sent: true, deliveredViaEmail },
    { status: 200 }
  );
}
