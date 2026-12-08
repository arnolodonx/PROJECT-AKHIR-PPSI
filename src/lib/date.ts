const JAKARTA_TIMEZONE = "Asia/Jakarta";

const DAYS_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/**
 * Memformat tanggal/waktu dalam zona Asia/Jakarta:
 * contoh: "Senin, 7 Desember 2026, 14.20 WIB"
 */
export function formatJakartaDateTime(input: string | Date): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: JAKARTA_TIMEZONE,
    weekday: "short",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  const dayIndex = weekdayMap[get("weekday")] ?? 0;
  const dayName = DAYS_ID[dayIndex] ?? "";
  const dayNum = Number(get("day"));
  const monthName = MONTHS_ID[Number(get("month")) - 1] ?? "";
  const year = get("year");
  const hour = get("hour") === "24" ? "00" : get("hour");
  const minute = get("minute");

  return `${dayName}, ${dayNum} ${monthName} ${year}, ${hour}.${minute} WIB`;
}

export function formatJakartaDateOnly(input: string | Date): string {
  const date =
    typeof input === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input)
      ? new Date(`${input}T00:00:00+07:00`)
      : typeof input === "string"
        ? new Date(input)
        : input;

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: JAKARTA_TIMEZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  const dayNum = Number(get("day"));
  const monthName = MONTHS_ID[Number(get("month")) - 1] ?? "";
  const year = get("year");

  return `${dayNum} ${monthName} ${year}`;
}

export function formatRelativeAge(input: string | Date, now: Date = new Date()): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  const diffMs = Math.max(0, now.getTime() - date.getTime());
  const diffMinutes = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMinutes < 60) {
    return "Baru saja";
  }
  if (diffHours < 24) {
    return `${diffHours} jam lalu`;
  }
  return `${diffDays} hari lalu`;
}
