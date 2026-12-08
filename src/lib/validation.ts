import { z } from "zod";
import { BANDAR_LAMPUNG_KECAMATAN, REPORT_CATEGORIES } from "./constants";
import { REPORT_STATUSES, validateStatusNote } from "./status";
import { isValidTrackingCodeFormat } from "./tracking-code";

function getTodayJakartaDateString(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export const reportSubmissionSchema = z.object({
  category: z.enum(REPORT_CATEGORIES, {
    error: "Pilih salah satu kategori masalah.",
  }),
  title: z
    .string()
    .trim()
    .min(5, "Judul laporan minimal 5 karakter. Tulis ringkas masalah yang ditemukan.")
    .max(120, "Judul laporan maksimal 120 karakter."),
  description: z
    .string()
    .trim()
    .min(20, "Deskripsi minimal 20 karakter. Ceritakan kondisi dan sejak kapan.")
    .max(1000, "Deskripsi maksimal 1000 karakter."),
  kecamatan: z.enum(BANDAR_LAMPUNG_KECAMATAN, {
    error: "Pilih kecamatan lokasi kejadian di Bandar Lampung.",
  }),
  kelurahan: z
    .string()
    .trim()
    .max(80, "Nama kelurahan maksimal 80 karakter.")
    .optional()
    .or(z.literal("")),
  address_detail: z
    .string()
    .trim()
    .min(5, "Detail lokasi wajib diisi minimal 5 karakter sebagai patokan.")
    .max(300, "Detail lokasi maksimal 300 karakter."),
  incident_date: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine(
      (val) => {
        if (!val) return true;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
        const parsed = new Date(`${val}T00:00:00Z`);
        return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(val);
      },
      { message: "Format tanggal kejadian tidak valid." }
    )
    .refine(
      (val) => {
        if (!val) return true;
        return val <= getTodayJakartaDateString();
      },
      { message: "Tanggal kejadian tidak boleh di masa depan." }
    ),
  website: z.string().max(0, "Permintaan tidak dapat diproses.").optional().default(""),
});

export type ReportSubmissionInput = z.infer<typeof reportSubmissionSchema>;

export const trackingLookupSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Masukkan kode pelacakan Anda terlebih dahulu.")
    .refine((value) => isValidTrackingCodeFormat(value), {
      message: "Kode tidak ditemukan. Periksa kembali kode Anda.",
    }),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Masukkan alamat email yang valid."),
  password: z.string().min(1, "Masukkan kata sandi."),
});

export const statusUpdateSchema = z
  .object({
    reportId: z.string().uuid("ID laporan tidak valid."),
    newStatus: z.enum(REPORT_STATUSES, {
      error: "Status tujuan tidak valid.",
    }),
    note: z.string().trim().max(500, "Catatan maksimal 500 karakter.").default(""),
  })
  .superRefine((data, ctx) => {
    const check = validateStatusNote(data.newStatus, data.note);
    if (!check.valid && check.error) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["note"],
        message: check.error,
      });
    }
  });

export type StatusUpdateInput = z.infer<typeof statusUpdateSchema>;
