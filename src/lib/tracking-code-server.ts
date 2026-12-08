import "server-only";
import crypto from "node:crypto";
import { CROCKFORD_ALPHABET, stripTrackingCode } from "./tracking-code";

/**
 * Menghasilkan kode pelacakan acak 12 karakter Crockford Base32 (60 bit entropi)
 * dengan format LK-XXXX-XXXX-XXXX.
 */
export function generateTrackingCode(): string {
  const bytes = crypto.randomBytes(12);
  let body = "";
  for (let i = 0; i < 12; i += 1) {
    const byte = bytes[i] ?? 0;
    body += CROCKFORD_ALPHABET[byte % 32];
  }
  return `LK-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`;
}

/**
 * Menghitung hash SHA-256 hex dari kode pelacakan yang telah dinormalisasi.
 * Hanya hash ini yang boleh disimpan ke database.
 */
export function hashTrackingCode(code: string): string {
  const normalized = stripTrackingCode(code);
  return crypto.createHash("sha256").update(normalized).digest("hex");
}
