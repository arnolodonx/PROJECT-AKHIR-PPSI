import { describe, expect, it } from "vitest";
import { formatJakartaDateTime, formatRelativeAge } from "@/lib/date";
import { OFFICIAL_CHANNELS } from "@/lib/official-channels";

describe("lib/date dan lib/official-channels", () => {
  it("memformat waktu dalam zona Asia/Jakarta secara manusiawi", () => {
    // 2026-12-07T07:20:00Z = Senin, 7 Desember 2026, 14.20 WIB
    const formatted = formatJakartaDateTime("2026-12-07T07:20:00Z");
    expect(formatted).toContain("Senin");
    expect(formatted).toContain("7 Desember 2026");
    expect(formatted).toContain("14.20 WIB");
  });

  it("menghitung umur relatif laporan untuk tabel admin", () => {
    const now = new Date("2026-12-08T12:00:00Z");
    expect(formatRelativeAge("2026-12-08T11:45:00Z", now)).toBe("Baru saja");
    expect(formatRelativeAge("2026-12-08T09:00:00Z", now)).toBe("3 jam lalu");
    expect(formatRelativeAge("2026-12-05T12:00:00Z", now)).toBe("3 hari lalu");
  });

  it("menyediakan tautan resmi Lampung-In dan SP4N-LAPOR! Lampung", () => {
    expect(OFFICIAL_CHANNELS.length).toBeGreaterThanOrEqual(2);
    const urls = OFFICIAL_CHANNELS.map((c) => c.url);
    expect(urls.some((u) => u.includes("lampungprov.go.id"))).toBe(true);
    expect(urls.some((u) => u.includes("lapor.go.id"))).toBe(true);
  });
});
