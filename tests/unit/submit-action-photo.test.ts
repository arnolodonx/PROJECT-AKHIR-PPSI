// @vitest-environment node
import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { submitReportAction, trackReportAction } from "@/app/actions/reports";

const mockRpc = vi.fn();
const mockUpload = vi.fn();
const mockRemove = vi.fn();

vi.mock("@/lib/local/config", () => ({
  isSupabaseConfigured: () => true,
  getLocalDataDir: () => "",
  getLocalSigningSecret: () => "test-secret-00000000000000000000",
}));

vi.mock("@/lib/supabase/service", () => ({
  REPORT_PHOTOS_BUCKET: "report-photos",
  SIGNED_URL_TTL_SECONDS: 600,
  createServiceClient: () => ({
    rpc: mockRpc,
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
    }),
    storage: {
      from: () => ({
        upload: mockUpload,
        remove: mockRemove,
      }),
    },
  }),
  uploadProcessedPhoto: (...args: unknown[]) => mockUpload(...args),
  removePhotoSilently: (...args: unknown[]) => mockRemove(...args),
  createSignedPhotoUrl: vi.fn().mockResolvedValue(null),
}));

function buildValidFormData(): FormData {
  const fd = new FormData();
  fd.set("category", "JALAN_TROTOAR");
  fd.set("title", "Lubang jalan di depan sekolah");
  fd.set("description", "Lubang berdiameter 60 cm di lajur kanan jalan sejak dua hari yang lalu.");
  fd.set("kecamatan", "Kedaton");
  fd.set("kelurahan", "Sidodadi");
  fd.set("address_detail", "Depan gerbang sekolah Jl. Teuku Umar");
  fd.set("incident_date", "2026-12-05");
  fd.set("website", "");
  return fd;
}

describe("Server Actions warga — foto, honeypot, dan kegagalan DB", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRpc.mockResolvedValue({ data: { id: "r-1" }, error: null });
    mockUpload.mockResolvedValue("random-photo.webp");
  });

  it("menolak file non-gambar yang disamarkan dengan ekstensi .jpg", async () => {
    const fd = buildValidFormData();
    const fakeJpg = new File(["bukan gambar sama sekali"], "palsu.jpg", { type: "image/jpeg" });
    fd.set("photo", fakeJpg);

    const result = await submitReportAction(fd);
    expect(result.status).toBe("validation_error");
    if (result.status === "validation_error") {
      expect(result.fieldErrors.photo).toMatch(/Format foto tidak didukung/i);
    }
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("memproses foto JPEG valid menjadi WebP sebelum diunggah", async () => {
    const fd = buildValidFormData();
    const jpegBytes = await sharp({
      create: { width: 800, height: 600, channels: 3, background: { r: 20, g: 80, b: 60 } },
    })
      .jpeg()
      .toBuffer();

    const validFile = new File([new Uint8Array(jpegBytes)], "jalan.jpg", { type: "image/jpeg" });
    fd.set("photo", validFile);

    const result = await submitReportAction(fd);
    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(result.trackingCode).toMatch(/^LK-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/);
    }
    expect(mockUpload).toHaveBeenCalledTimes(1);
    const uploadedBuffer = mockUpload.mock.calls[0]?.[1] as Buffer;
    const meta = await sharp(uploadedBuffer).metadata();
    expect(meta.format).toBe("webp");
  });

  it("menolak honeypot terisi tanpa menyimpan ke database", async () => {
    const fd = buildValidFormData();
    fd.set("website", "https://spam-bot.example");

    const result = await submitReportAction(fd);
    expect(result.status).toBe("error");
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("tidak menampilkan kode pelacakan dan membersihkan foto saat database gagal", async () => {
    const fd = buildValidFormData();
    const pngBytes = await sharp({
      create: { width: 400, height: 400, channels: 3, background: { r: 30, g: 30, b: 30 } },
    })
      .png()
      .toBuffer();
    fd.set("photo", new File([new Uint8Array(pngBytes)], "bukti.png", { type: "image/png" }));

    mockRpc.mockResolvedValue({ data: null, error: { message: "DB connection failed" } });

    const result = await submitReportAction(fd);
    expect(result.status).toBe("error");
    expect(mockRemove).toHaveBeenCalledWith(expect.anything(), "random-photo.webp");
  });

  it("trackReportAction mengembalikan pesan umum untuk format kode tidak valid maupun tidak ditemukan", async () => {
    const badFormat = new FormData();
    badFormat.set("code", "INVALID");
    const r1 = await trackReportAction(badFormat);

    const notInDb = new FormData();
    notInDb.set("code", "LK-7K3M-9P2R-4W8N");
    const r2 = await trackReportAction(notInDb);

    expect(r1).toEqual({
      status: "not_found",
      error: "Kode tidak ditemukan. Periksa kembali kode Anda.",
    });
    expect(r2).toEqual({
      status: "not_found",
      error: "Kode tidak ditemukan. Periksa kembali kode Anda.",
    });
  });
});
