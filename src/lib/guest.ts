import crypto from "node:crypto";

export const GUEST_COOKIE_NAME = "roaster_guest";
const GUEST_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

function getSigningSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    "roaster-guest-cookie-dev-secret"
  );
}

function signGuestId(guestId: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(guestId)
    .digest("hex");
}

function verifySignedToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }
  const [guestId, signature] = parts;
  if (!guestId || !signature || !/^[a-f0-9-]{36}$/i.test(guestId)) {
    return null;
  }
  const expected = signGuestId(guestId);
  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) {
    return null;
  }
  return crypto.timingSafeEqual(sigBuf, expBuf) ? guestId : null;
}

function parseCookieHeader(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) {
    return null;
  }
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) {
      continue;
    }
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
}

export interface GuestFingerprint {
  guestId: string;
  signedToken: string;
  fingerprintHash: string;
  hasExistingCookie: boolean;
}

export function resolveGuestFingerprint(
  request: Request,
  clientIp: string
): GuestFingerprint {
  const rawCookie = parseCookieHeader(
    request.headers.get("cookie"),
    GUEST_COOKIE_NAME
  );
  const verifiedId = rawCookie ? verifySignedToken(rawCookie) : null;
  const guestId = verifiedId ?? crypto.randomUUID();
  const signedToken = `${guestId}.${signGuestId(guestId)}`;

  const ipHash = crypto
    .createHash("sha256")
    .update(clientIp)
    .digest("hex");

  const fingerprintHash = crypto
    .createHash("sha256")
    .update(`${guestId}:${ipHash}`)
    .digest("hex");

  return {
    guestId,
    signedToken,
    fingerprintHash,
    hasExistingCookie: verifiedId !== null,
  };
}

export function buildGuestSetCookieHeader(signedToken: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${GUEST_COOKIE_NAME}=${encodeURIComponent(
    signedToken
  )}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${GUEST_COOKIE_MAX_AGE}${secure}`;
}
