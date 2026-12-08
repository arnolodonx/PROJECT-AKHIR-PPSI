import crypto from "node:crypto";

export const LOCAL_SESSION_COOKIE_NAME = "lk_admin_session";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 jam

export interface LocalSessionPayload {
  userId: string;
  email: string;
  role: "admin";
  exp: number;
}

function signPayload(encodedPayload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(encodedPayload).digest("base64url");
}

export function createLocalSessionToken(
  email: string,
  secret: string,
  userId = "00000000-0000-4000-8000-000000000001"
): string {
  const payload: LocalSessionPayload = {
    userId,
    email,
    role: "admin",
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(encoded, secret);
  return `${encoded}.${signature}`;
}

export function verifyLocalSessionToken(
  token: string | undefined,
  secret: string
): LocalSessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = signPayload(encoded, secret);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as LocalSessionPayload;

    if (
      parsed.role !== "admin" ||
      typeof parsed.userId !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now()
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function getLocalAdminCredentials(): { email: string; password: string } {
  const email = (process.env.ADMIN_EMAIL?.trim() || "admin@laporkota.example").toLowerCase();
  const password = process.env.ADMIN_PASSWORD?.trim() || "@admin123";
  return { email, password };
}

export function verifyLocalAdminPassword(emailInput: string, passwordInput: string): boolean {
  const expected = getLocalAdminCredentials();
  const emailClean = emailInput.trim().toLowerCase();

  if (emailClean !== expected.email) {
    return false;
  }

  const a = Buffer.from(passwordInput, "utf8");
  const b = Buffer.from(expected.password, "utf8");
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function signLocalPhotoQuery(
  photoPath: string,
  expiresAtSec: number,
  secret: string
): string {
  return crypto.createHmac("sha256", secret).update(`${photoPath}:${expiresAtSec}`).digest("hex");
}

export function verifyLocalPhotoQuery(
  photoPath: string,
  expiresAtSec: number,
  sig: string,
  secret: string
): boolean {
  if (!/^[0-9a-f-]{36}\.webp$/i.test(photoPath)) return false;
  if (!Number.isFinite(expiresAtSec) || expiresAtSec < Math.floor(Date.now() / 1000)) {
    return false;
  }
  const expected = signLocalPhotoQuery(photoPath, expiresAtSec, secret);
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
