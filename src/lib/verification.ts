import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { verificationTokens } from "@/db/schema";

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

export function hashVerificationToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function resolveAppBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "");
  return configured || "http://localhost:3001";
}

/**
 * Generates a single-use verification token in Neon Postgres and sends a
 * verification email if Resend is configured, or logs the link cleanly.
 */
export async function issueVerificationToken(
  email: string
): Promise<{ deliveredViaEmail: boolean }> {
  const normalizedEmail = email.trim().toLowerCase();
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashVerificationToken(rawToken);
  const expires = new Date(Date.now() + TOKEN_TTL_MS);

  await db
    .delete(verificationTokens)
    .where(eq(verificationTokens.identifier, normalizedEmail));

  await db.insert(verificationTokens).values({
    identifier: normalizedEmail,
    token: tokenHash,
    expires,
  });

  const verifyUrl = `${resolveAppBaseUrl()}/api/auth/verify?token=${encodeURIComponent(
    rawToken
  )}`;

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from:
            process.env.RESEND_FROM_EMAIL?.trim() ||
            "Roaster <onboarding@resend.dev>",
          to: [normalizedEmail],
          subject: "Verify your Roaster account (5 free roasts)",
          text: `Verify your email to unlock your 5 Starter roasts:\n\n${verifyUrl}\n\nThis link expires in 24 hours.`,
        }),
      });
      if (res.ok) {
        return { deliveredViaEmail: true };
      }
      console.warn(
        `[Roaster Auth] Resend delivery returned ${res.status}; falling back to console log.`
      );
    } catch (err) {
      console.warn("[Roaster Auth] Resend request failed:", err);
    }
  }

  console.info(
    `\n[Roaster Auth] Verify email for ${normalizedEmail}:\n${verifyUrl}\n`
  );
  return { deliveredViaEmail: false };
}
