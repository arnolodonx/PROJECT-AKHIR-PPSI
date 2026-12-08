import { describe, expect, it } from "vitest";
import {
  CROCKFORD_ALPHABET,
  formatTrackingCodeInput,
  isValidTrackingCodeFormat,
  stripTrackingCode,
} from "@/lib/tracking-code";
import { generateTrackingCode, hashTrackingCode } from "@/lib/tracking-code-server";

describe("lib/tracking-code — generator, normalisasi, dan hashing", () => {
  it("memakai alfabet Crockford Base32 tanpa huruf ambigu I, L, O, U", () => {
    expect(CROCKFORD_ALPHABET).toHaveLength(32);
    for (const forbidden of ["I", "L", "O", "U"]) {
      expect(CROCKFORD_ALPHABET).not.toContain(forbidden);
    }
  });

  it("membangkitkan kode berformat LK-XXXX-XXXX-XXXX dengan entropi >= 60 bit tanpa duplikat pada 10.000 sampel", () => {
    const pattern = new RegExp(
      `^LK-[${CROCKFORD_ALPHABET}]{4}-[${CROCKFORD_ALPHABET}]{4}-[${CROCKFORD_ALPHABET}]{4}$`
    );
    const seen = new Set<string>();

    for (let i = 0; i < 10_000; i += 1) {
      const code = generateTrackingCode();
      expect(code).toMatch(pattern);
      seen.add(code);
    }

    expect(seen.size).toBe(10_000);
  });

  it("menormalisasi dan memformat input tanpa peka huruf besar/kecil dan toleran spasi/tanda hubung", () => {
    expect(stripTrackingCode("lk 7k3m - 9p2r 4w8n")).toBe("LK7K3M9P2R4W8N");
    expect(formatTrackingCodeInput("lk7k3m9p2r4w8n")).toBe("LK-7K3M-9P2R-4W8N");
    expect(formatTrackingCodeInput("7k3m9p2r4w8n")).toBe("LK-7K3M-9P2R-4W8N");
    expect(formatTrackingCodeInput("LK 7K3M 9P")).toBe("LK-7K3M-9P");
    expect(isValidTrackingCodeFormat("lk-7k3m-9p2r-4w8n")).toBe(true);
    expect(isValidTrackingCodeFormat("LK 7K3M 9P2R 4W8N")).toBe(true);
    expect(isValidTrackingCodeFormat("LK-7I3M-9P2R-4W8N")).toBe(false); // ada huruf I
    expect(isValidTrackingCodeFormat("LK-7K3M-9P2R")).toBe(false); // terlalu pendek
  });

  it("menghasilkan hash SHA-256 yang konsisten tanpa menyimpan kode asli", () => {
    const code = "LK-7K3M-9P2R-4W8N";
    const hash1 = hashTrackingCode(code);
    const hash2 = hashTrackingCode("lk 7k3m 9p2r 4w8n");

    expect(hash1).toHaveLength(64);
    expect(hash1).toMatch(/^[0-9a-f]{64}$/);
    expect(hash1).toBe(hash2);
    expect(hash1).not.toContain("7K3M");
  });
});
