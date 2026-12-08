import { describe, expect, it } from "vitest";
import { BANDAR_LAMPUNG_KECAMATAN, REPORT_CATEGORIES } from "@/lib/constants";
import { reportSubmissionSchema, statusUpdateSchema } from "@/lib/validation";

describe("lib/validation — skema Zod form laporan & pembaruan status", () => {
  const validPayload = {
    category: "JALAN_TROTOAR" as const,
    title: "Lubang jalan di depan pasar",
    description:
      "Lubang cukup dalam di sisi kiri jalan sejak tiga hari yang lalu dan membahayakan motor.",
    kecamatan: "Rajabasa",
    kelurahan: "Rajabasa",
    address_detail: "Depan minimarket Jl. Z.A. Pagar Alam, sisi arah Rajabasa",
    incident_date: "2026-12-01",
    website: "",
  };

  it("memuat tepat 20 kecamatan resmi Bandar Lampung dan 4 kategori laporan", () => {
    expect(BANDAR_LAMPUNG_KECAMATAN).toHaveLength(20);
    expect(REPORT_CATEGORIES).toEqual([
      "JALAN_TROTOAR",
      "LAMPU_JALAN",
      "DRAINASE",
      "FASILITAS_UMUM",
    ]);
  });

  it("menerima input laporan yang valid dan tanggal kejadian kosong", () => {
    expect(reportSubmissionSchema.safeParse(validPayload).success).toBe(true);
    expect(
      reportSubmissionSchema.safeParse({
        ...validPayload,
        kelurahan: "",
        incident_date: "",
      }).success
    ).toBe(true);
  });

  it("menolak deskripsi di bawah 20 karakter dan kecamatan di luar daftar", () => {
    const shortDesc = reportSubmissionSchema.safeParse({
      ...validPayload,
      description: "Terlalu pendek",
    });
    expect(shortDesc.success).toBe(false);

    const invalidKec = reportSubmissionSchema.safeParse({
      ...validPayload,
      kecamatan: "Kecamatan Fiktif",
    });
    expect(invalidKec.success).toBe(false);
  });

  it("menolak tanggal kejadian di masa depan", () => {
    const future = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const result = reportSubmissionSchema.safeParse({
      ...validPayload,
      incident_date: future,
    });
    expect(result.success).toBe(false);
  });

  it("menolak honeypot yang terisi", () => {
    const bot = reportSubmissionSchema.safeParse({
      ...validPayload,
      website: "https://spam.example",
    });
    expect(bot.success).toBe(false);
  });

  it("memvalidasi skema statusUpdateSchema untuk catatan DITOLAK dan SELESAI", () => {
    const reportId = "11111111-1111-4111-8111-111111111111";
    expect(statusUpdateSchema.safeParse({ reportId, newStatus: "DITOLAK", note: "" }).success).toBe(
      false
    );
    expect(
      statusUpdateSchema.safeParse({
        reportId,
        newStatus: "DITOLAK",
        note: "Lokasi bukan fasilitas umum",
      }).success
    ).toBe(true);
    expect(
      statusUpdateSchema.safeParse({ reportId, newStatus: "SELESAI", note: "Beres" }).success
    ).toBe(false);
    expect(
      statusUpdateSchema.safeParse({
        reportId,
        newStatus: "SELESAI",
        note: "Perbaikan lampu jalan sudah selesai dilaksanakan.",
      }).success
    ).toBe(true);
  });
});
