import { describe, expect, it } from "vitest";
import {
  REPORT_STATUSES,
  allowedNextStatuses,
  canTransition,
  isTerminalStatus,
  requiresNote,
  validateStatusNote,
  type ReportStatus,
} from "@/lib/status";

describe("lib/status — aturan transisi dan catatan status", () => {
  const expectedAllowed: Record<ReportStatus, ReportStatus[]> = {
    MENUNGGU: ["DITINJAU", "DITOLAK"],
    DITINJAU: ["DIPROSES", "DITOLAK"],
    DIPROSES: ["SELESAI", "DITINJAU"],
    SELESAI: [],
    DITOLAK: [],
  };

  it("menguji canTransition untuk seluruh kombinasi 5x5 status", () => {
    for (const from of REPORT_STATUSES) {
      for (const to of REPORT_STATUSES) {
        const expected = expectedAllowed[from].includes(to);
        expect(canTransition(from, to)).toBe(expected);
      }
    }
  });

  it("mengembalikan daftar status berikutnya yang valid lewat allowedNextStatuses", () => {
    expect(allowedNextStatuses("MENUNGGU")).toEqual(["DITINJAU", "DITOLAK"]);
    expect(allowedNextStatuses("DITINJAU")).toEqual(["DIPROSES", "DITOLAK"]);
    expect(allowedNextStatuses("DIPROSES")).toEqual(["SELESAI", "DITINJAU"]);
    expect(allowedNextStatuses("SELESAI")).toEqual([]);
    expect(allowedNextStatuses("DITOLAK")).toEqual([]);
  });

  it("menandai SELESAI dan DITOLAK sebagai status terminal", () => {
    expect(isTerminalStatus("SELESAI")).toBe(true);
    expect(isTerminalStatus("DITOLAK")).toBe(true);
    expect(isTerminalStatus("MENUNGGU")).toBe(false);
    expect(isTerminalStatus("DITINJAU")).toBe(false);
    expect(isTerminalStatus("DIPROSES")).toBe(false);
  });

  it("mewajibkan catatan hanya untuk status SELESAI dan DITOLAK lewat requiresNote", () => {
    expect(requiresNote("MENUNGGU")).toBe(false);
    expect(requiresNote("DITINJAU")).toBe(false);
    expect(requiresNote("DIPROSES")).toBe(false);
    expect(requiresNote("SELESAI")).toBe(true);
    expect(requiresNote("DITOLAK")).toBe(true);
  });

  it("memvalidasi panjang catatan wajib untuk DITOLAK dan SELESAI", () => {
    expect(validateStatusNote("DITOLAK", "").valid).toBe(false);
    expect(validateStatusNote("DITOLAK", "   ").valid).toBe(false);
    expect(validateStatusNote("DITOLAK", "abc").valid).toBe(false);
    expect(validateStatusNote("DITOLAK", "Bukan fasilitas umum").valid).toBe(true);

    expect(validateStatusNote("SELESAI", "").valid).toBe(false);
    expect(validateStatusNote("SELESAI", "Sudah beres").valid).toBe(true); // 11 char
    expect(validateStatusNote("SELESAI", "Selesai").valid).toBe(false); // 7 char < 10

    expect(validateStatusNote("DITINJAU", "").valid).toBe(true);
    expect(validateStatusNote("DIPROSES", "").valid).toBe(true);
  });
});
