import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json(
      { user: null },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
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

  return Response.json(
    {
      user: userRow
        ? {
            id: userRow.id,
            name: userRow.name,
            email: userRow.email,
            image: userRow.image,
            emailVerified: Boolean(userRow.emailVerified),
            auditsUsed: userRow.auditsUsed,
            maxAudits: userRow.maxAudits,
          }
        : null,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
