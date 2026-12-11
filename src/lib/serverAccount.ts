import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import type { AccountUser } from "@/lib/account";

/**
 * Fetches the authenticated user's account and quota details on the server
 * so Navbar and protected pages render immediately without client auth flicker.
 */
export async function getServerAccountUser(): Promise<AccountUser | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }

  const [userRow] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      image: users.image,
      emailVerified: users.emailVerified,
      auditsUsed: users.auditsUsed,
      maxAudits: users.maxAudits,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (!userRow) {
    return null;
  }

  return {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    image: userRow.image,
    emailVerified: Boolean(userRow.emailVerified),
    auditsUsed: userRow.auditsUsed,
    maxAudits: userRow.maxAudits,
  };
}
