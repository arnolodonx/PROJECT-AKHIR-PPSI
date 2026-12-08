// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  createLocalSessionToken,
  signLocalPhotoQuery,
  verifyLocalAdminPassword,
  verifyLocalPhotoQuery,
  verifyLocalSessionToken,
} from "@/lib/local/auth";

describe("Mode pembelajaran lokal — token sesi HMAC dan tanda tangan foto", () => {
  const secret = "test-signing-secret-for-laporkota-local-mode";

  it("membuat dan memverifikasi token sesi admin HMAC-SHA256 serta menolak token yang diubah", () => {
    const token = createLocalSessionToken("admin@laporkota.example", secret);
    const verified = verifyLocalSessionToken(token, secret);

    expect(verified).not.toBeNull();
    expect(verified?.email).toBe("admin@laporkota.example");
    expect(verified?.role).toBe("admin");

    const tampered = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;
    expect(verifyLocalSessionToken(tampered, secret)).toBeNull();
    expect(verifyLocalSessionToken(undefined, secret)).toBeNull();
  });

  it("memverifikasi kredensial admin default lokal dengan timing-safe check", () => {
    expect(verifyLocalAdminPassword("ADMIN@laporkota.example", "@admin123")).toBe(true);
    expect(verifyLocalAdminPassword("admin@laporkota.example", "salah")).toBe(false);
    expect(verifyLocalAdminPassword("bukan@example.com", "@admin123")).toBe(false);
  });

  it("memvalidasi signed photo query dan menolak path traversal atau URL kedaluwarsa", () => {
    const photoPath = "11111111-1111-4111-8111-111111111111.webp";
    const futureExp = Math.floor(Date.now() / 1000) + 600;
    const sig = signLocalPhotoQuery(photoPath, futureExp, secret);

    expect(verifyLocalPhotoQuery(photoPath, futureExp, sig, secret)).toBe(true);
    expect(verifyLocalPhotoQuery("../secret.txt", futureExp, sig, secret)).toBe(false);

    const expiredExp = Math.floor(Date.now() / 1000) - 10;
    const expiredSig = signLocalPhotoQuery(photoPath, expiredExp, secret);
    expect(verifyLocalPhotoQuery(photoPath, expiredExp, expiredSig, secret)).toBe(false);
  });
});
