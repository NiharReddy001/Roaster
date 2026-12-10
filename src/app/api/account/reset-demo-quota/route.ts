import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json(
      { error: "UNAUTHORIZED", message: "Sign in to reset your demo quota." },
      { status: 401 }
    );
  }

  const [updated] = await db
    .update(users)
    .set({ auditsUsed: 0 })
    .where(eq(users.id, session.user.id))
    .returning({
      auditsUsed: users.auditsUsed,
      maxAudits: users.maxAudits,
    });

  if (!updated) {
    return Response.json(
      { error: "NOT_FOUND", message: "User account not found." },
      { status: 404 }
    );
  }

  return Response.json(
    {
      ok: true,
      auditsUsed: updated.auditsUsed,
      maxAudits: updated.maxAudits,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
