/**
 * OAuth helpers — state signing/verification + config check.
 * Extracted here so route files stay pure route handlers (Next.js
 * validates route exports strictly).
 */

/** True when both OAuth env vars exist — gates the whole sign-in feature. */
export function oauthEnabled(): boolean {
  return Boolean(
    process.env.GITHUB_OAUTH_CLIENT_ID && process.env.GITHUB_OAUTH_CLIENT_SECRET
  );
}

/**
 * HMAC-SHA256-signed state: "{uuid}.{expiry}.{sig}" — tamper-proof and
 * expiring, with zero server-side session storage.
 */
export async function signState(secret: string): Promise<string> {
  const uuid = crypto.randomUUID();
  const expires = Date.now() + 10 * 60 * 1000;
  const payload = `${uuid}.${expires}`;
  const sig = await hmac(secret, payload);
  return `${payload}.${sig}`;
}

/** Verify a state string: right shape, unexpired, signature matches. */
export async function verifyState(state: string, secret: string): Promise<boolean> {
  const parts = state.split(".");
  if (parts.length !== 3) return false;
  const expires = Number(parts[1]);
  if (!Number.isFinite(expires) || Date.now() > expires) return false;
  const expected = await hmac(secret, `${parts[0]}.${parts[1]}`);
  return expected === parts[2];
}

async function hmac(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
