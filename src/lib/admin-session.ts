import crypto from "crypto";
import { cookies } from "next/headers";

export const ROOT_ADMIN_EMAIL = "gdtotremux@gmail.com";
export const ADMIN_COOKIE_NAME = "amalda_admin_session";
const SESSION_TTL_MS = 30 * 60 * 1000; // 30-minute strict admin window

function getSigningSecret(): string {
  const secret =
    process.env.AMALDA_ADMIN_SECRET ||
    process.env.AMALDA_SLUG_SECRET ||
    process.env.AMALDA_BACKEND_API_KEY;

  if (!secret) {
    throw new Error("Server configuration error: missing admin signing secret.");
  }

  return secret;
}

function sign(payload: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
}

export async function issueAdminSessionCookie(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (normalized !== ROOT_ADMIN_EMAIL) {
    throw new Error("Unauthorized root admin email.");
  }

  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = `${normalized}|${expiresAt}`;
  const signature = sign(payload);
  const token = `${payload}|${signature}`;

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  // Single authoritative Path=/ deletion matching issueAdminSessionCookie()
  cookieStore.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  });
}

export async function hasValidAdminSession(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!raw) return false;

    const parts = raw.split("|");
    if (parts.length !== 3) return false;

    const [email, expStr, providedSig] = parts;
    if (email !== ROOT_ADMIN_EMAIL) return false;

    const expiresAt = Number(expStr);
    if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

    const expectedSig = sign(`${email}|${expStr}`);
    const providedBuf = Buffer.from(providedSig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");

    if (providedBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(providedBuf, expectedBuf);
  } catch {
    return false;
  }
}
