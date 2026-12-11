import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { issueVerificationToken } from "@/lib/verification";

const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(80, "Name must be 80 characters or fewer."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be 128 characters or fewer."),
});

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json(
      { error: "INVALID_BODY", message: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const parsed = signupSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Response.json(
      {
        error: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid signup details.",
      },
      { status: 400 }
    );
  }

  const normalizedEmail = parsed.data.email.toLowerCase();

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  if (existing) {
    return Response.json(
      {
        error: "EMAIL_IN_USE",
        message: "An account with that email already exists. Log in instead.",
      },
      { status: 409 }
    );
  }

  const passwordHash = await hash(parsed.data.password, 12);

  const [created] = await db
    .insert(users)
    .values({
      name: parsed.data.name,
      email: normalizedEmail,
      emailVerified: null,
      passwordHash,
      auditsUsed: 0,
      maxAudits: 5,
    })
    .returning({
      id: users.id,
      name: users.name,
      email: users.email,
      emailVerified: users.emailVerified,
      auditsUsed: users.auditsUsed,
      maxAudits: users.maxAudits,
    });

  const { deliveredViaEmail } = await issueVerificationToken(normalizedEmail);

  return Response.json(
    {
      user: {
        ...created,
        emailVerified: Boolean(created.emailVerified),
      },
      requiresVerification: true,
      deliveredViaEmail,
    },
    { status: 201 }
  );
}
