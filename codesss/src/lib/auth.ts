import crypto from "crypto";
import { cookies } from "next/headers";

/**
 * Server-side admin auth. The password lives ONLY in the ADMIN_PASSWORD
 * environment variable — it is never shipped to the browser.
 *
 * After the password is verified the server issues an HMAC-signed session
 * token. The browser may present it in any of four ways, so access keeps
 * working where cookies and storage are refused (embedded previews, strict
 * privacy settings):
 *   1. JSON body  { token }      ← primary: needs nothing but a POST
 *   2. header     x-admin-token
 *   3. query      ?key=
 *   4. httpOnly cookie
 * Every form is verified here, on the server.
 */

const COOKIE_NAME = "nyy_session";
const TOKEN_HEADER = "x-admin-token";
const TTL_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Key used to sign session tokens. There is deliberately no built-in default:
 * a default would be public the moment this code is, and anyone could forge a
 * session with it. With no key configured, no session can be made or accepted.
 */
function secret(): string | null {
  return process.env.AUTH_SECRET || process.env.ADMIN_PASSWORD || null;
}

function hmac(payload: string): string | null {
  const key = secret();
  if (!key) return null;
  return crypto.createHmac("sha256", key).update(payload).digest("hex");
}

export function createSessionToken(): string {
  const exp = Date.now() + TTL_MS;
  const sig = hmac(String(exp));
  if (!sig) {
    throw new Error("ADMIN_PASSWORD is not configured on this server.");
  }
  return `${exp}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const [expRaw, sig] = token.split(".");
  if (!expRaw || !sig) return false;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const expected = hmac(expRaw);
  if (!expected) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

export function checkPassword(candidate: string): boolean {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  const a = Buffer.from(candidate.trim());
  const b = Buffer.from(real.trim());
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/** Body token, header, query key or cookie — any one proves the session. */
export async function isAuthedRequest(
  req?: Request,
  bodyToken?: string | null,
): Promise<boolean> {
  if (verifySessionToken(bodyToken)) return true;
  if (req) {
    if (verifySessionToken(req.headers.get(TOKEN_HEADER))) return true;
    try {
      if (verifySessionToken(new URL(req.url).searchParams.get("key"))) {
        return true;
      }
    } catch {
      /* malformed URL — fall through to the cookie */
    }
  }
  try {
    const store = await cookies();
    return verifySessionToken(store.get(COOKIE_NAME)?.value);
  } catch {
    return false;
  }
}

/**
 * Over HTTPS the cookie is SameSite=None + Secure so it also survives inside
 * a cross-site frame; over plain HTTP (local dev) it falls back to Lax.
 */
export function sessionCookieOptions(req: Request) {
  let proto = req.headers.get("x-forwarded-proto") ?? "";
  if (!proto) {
    try {
      proto = new URL(req.url).protocol.replace(":", "");
    } catch {
      proto = "http";
    }
  }
  const https = proto.split(",")[0].trim() === "https";
  return {
    httpOnly: true,
    sameSite: https ? ("none" as const) : ("lax" as const),
    secure: https,
    path: "/",
    maxAge: Math.floor(TTL_MS / 1000),
  };
}

export const sessionCookieName = COOKIE_NAME;
export const adminTokenHeader = TOKEN_HEADER;
export const sessionTtlMs = TTL_MS;
