export const REPORT_STATUSES = ["MENUNGGU", "DITINJAU", "DIPROSES", "SELESAI", "DITOLAK"] as const;

export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const STATUS_LABELS: Record<ReportStatus, string> = {
  MENUNGGU: "Menunggu ditinjau",
  DITINJAU: "Ditinjau",
  DIPROSES: "Diproses",
  SELESAI: "Selesai",
  DITOLAK: "Tidak dapat ditindaklanjuti",
};

export const STATUS_ACTION_LABELS: Record<Exclude<ReportStatus, "MENUNGGU">, string> = {
  DITINJAU: "Tandai ditinjau",
  DIPROSES: "Mulai proses",
  SELESAI: "Tandai selesai",
  DITOLAK: "Tolak laporan",
};

const ALLOWED_TRANSITIONS: Record<ReportStatus, readonly ReportStatus[]> = {
  MENUNGGU: ["DITINJAU", "DITOLAK"],
  DITINJAU: ["DIPROSES", "DITOLAK"],
  DIPROSES: ["SELESAI", "DITINJAU"],
  SELESAI: [],
  DITOLAK: [],
};

export function allowedNextStatuses(current: ReportStatus): ReportStatus[] {
  return [...ALLOWED_TRANSITIONS[current]];
}

export function canTransition(from: ReportStatus, to: ReportStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function isTerminalStatus(status: ReportStatus): boolean {
  return status === "SELESAI" || status === "DITOLAK";
}

export function requiresNote(status: ReportStatus): boolean {
  return status === "SELESAI" || status === "DITOLAK";
}

export function minNoteLength(status: ReportStatus): number {
  if (status === "SELESAI") return 10;
  if (status === "DITOLAK") return 5;
  return 0;
}

export function validateStatusNote(
  status: ReportStatus,
  note: string
): { valid: boolean; error?: string } {
  const clean = note.trim();
  const minLength = minNoteLength(status);

  if (status === "DITOLAK" && clean.length < minLength) {
    return {
      valid: false,
      error: `Alasan wajib diisi minimal ${minLength} karakter agar pelapor memahami keputusannya.`,
    };
  }

  if (status === "SELESAI" && clean.length < minLength) {
    return {
      valid: false,
      error: `Catatan hasil wajib diisi minimal ${minLength} karakter.`,
    };
  }

  if (clean.length > 500) {
    return {
      valid: false,
      error: "Catatan maksimal 500 karakter.",
    };
  }

  return { valid: true };
}
