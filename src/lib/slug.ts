import crypto from "crypto";

const SLUG_DELIMITER = "--";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

function getMasterKey(): Buffer {
  const secret = process.env.AMALDA_SLUG_SECRET || process.env.AMALDA_BACKEND_API_KEY;
  if (!secret) {
    throw new Error("Server configuration error: missing AMALDA_SLUG_SECRET.");
  }
  return crypto.createHash("sha256").update(secret, "utf8").digest();
}

/**
 * Produces a clean, SEO/browser-friendly prefix from a filename.
 * Example: "Meridian_Mutual_NDA_2026.pdf" -> "meridian-mutual-nda-2026"
 */
function buildReadablePrefix(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, "");
  const slug = withoutExt
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/, "");

  return slug || "document";
}

/**
 * Generates a deterministic, tamper-proof, user-bound AES-256-GCM URL slug.
 */
export function encodeDocumentSlug(filename: string, userId: string): string {
  const key = getMasterKey();
  const aad = Buffer.from(`amalda:doc:${userId}`, "utf8");

  // Deterministic 12-byte IV per (userId, filename) so URLs remain bookmarkable & stable
  const iv = crypto
    .createHmac("sha256", key)
    .update(`iv:${userId}:${filename}`, "utf8")
    .digest()
    .subarray(0, IV_LENGTH);

  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(aad);

  const plaintext = Buffer.from(JSON.stringify({ f: filename }), "utf8");
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const token = Buffer.concat([iv, authTag, ciphertext]).toString("base64url");
  const prefix = buildReadablePrefix(filename);

  return `${prefix}${SLUG_DELIMITER}${token}`;
}

/**
 * Verifies and decrypts a user-bound document slug.
 * Returns the original filename, or null if tampered, malformed, or owned by another user.
 */
export function decodeDocumentSlug(slug: string, userId: string): string | null {
  try {
    if (!slug || !userId) return null;

    const delimiterIndex = slug.lastIndexOf(SLUG_DELIMITER);
    if (delimiterIndex === -1) return null;

    const token = slug.slice(delimiterIndex + SLUG_DELIMITER.length);
    if (!token) return null;

    const raw = Buffer.from(token, "base64url");
    if (raw.length <= IV_LENGTH + AUTH_TAG_LENGTH) return null;

    const iv = raw.subarray(0, IV_LENGTH);
    const authTag = raw.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
    const ciphertext = raw.subarray(IV_LENGTH + AUTH_TAG_LENGTH);

    const key = getMasterKey();
    const aad = Buffer.from(`amalda:doc:${userId}`, "utf8");

    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAAD(aad);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString(
      "utf8"
    );
    const parsed = JSON.parse(decrypted) as { f?: unknown };

    return typeof parsed.f === "string" && parsed.f.length > 0 ? parsed.f : null;
  } catch {
    return null;
  }
}
