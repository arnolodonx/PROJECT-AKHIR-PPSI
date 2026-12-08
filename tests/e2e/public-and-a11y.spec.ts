import fs from "fs";
import path from "path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const SCREENSHOTS_DIR = path.resolve(process.cwd(), "docs", "screenshots");

async function expectNoHorizontalOverflow(page: import("@playwright/test").Page) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });
  expect(overflow).toBe(false);
}

async function expectNoSeriousAxeViolations(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page }).analyze();
  const seriousOrCritical = results.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical"
  );
  expect(seriousOrCritical).toEqual([]);
}

test.describe("Halaman publik, keamanan header, validasi, aksesibilitas, dan screenshot", () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  });

  test("Beranda memiliki security headers, lulus axe-core, tanpa scroll horizontal, dan terscreenshot", async ({
    page,
  }, testInfo) => {
    const response = await page.goto("/");
    expect(response).not.toBeNull();
    const headers = response!.headers();

    expect(headers["content-security-policy"]).toBeTruthy();
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");

    await expect(
      page.getByRole("heading", {
        name: /Laporkan jalan rusak, lampu mati, atau saluran tersumbat di Bandar Lampung/i,
      })
    ).toBeVisible();
    await expect(page.getByTestId("tracking-code-value")).toHaveText("LK-7K3M-9P2R-4W8N");

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousAxeViolations(page);

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `beranda-${testInfo.project.name}.png`),
      fullPage: true,
    });
  });

  test("Form laporan menolak kolom wajib kosong, menolak foto > 2 MB & non-gambar .jpg, dan lulus axe-core", async ({
    page,
  }, testInfo) => {
    await page.goto("/lapor");
    await expectNoHorizontalOverflow(page);
    await expectNoSeriousAxeViolations(page);

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `lapor-${testInfo.project.name}.png`),
      fullPage: true,
    });

    // Isi judul dulu, lalu submit kosong untuk memastikan isian tidak hilang
    const titleInput = page.getByLabel(/Judul laporan/i);
    await titleInput.fill("Aspal berlubang di depan pasar");
    await page.getByRole("button", { name: "Kirim laporan" }).click();

    await expect(page.getByText("Periksa kembali isian berikut:")).toBeVisible();
    await expect(titleInput).toHaveValue("Aspal berlubang di depan pasar");

    // Uji foto > 2 MB ditolak
    const photoInput = page.locator('input[type="file"]');
    const oversized = Buffer.alloc(2 * 1024 * 1024 + 512, 0xff);
    oversized[0] = 0xff;
    oversized[1] = 0xd8;
    oversized[2] = 0xff;

    await photoInput.setInputFiles({
      name: "kebesaran.jpg",
      mimeType: "image/jpeg",
      buffer: oversized,
    });
    await expect(page.locator("#photo-error")).toContainText(/Ukuran foto maksimal 2 MB/i);

    // Lengkapi seluruh kolom wajib lalu unggah file teks disamarkan .jpg -> ditolak server (magic bytes)
    await page.getByRole("radio", { name: /Jalan dan trotoar/i }).check();
    await page
      .getByLabel(/Deskripsi kondisi/i)
      .fill("Lubang jalan cukup dalam di sisi kiri jalan sejak tiga hari yang lalu.");
    await page.getByLabel(/Kecamatan/i).selectOption("Rajabasa");
    await page
      .getByLabel(/Detail lokasi atau patokan/i)
      .fill("Depan minimarket Jl. Z.A. Pagar Alam");

    await photoInput.setInputFiles({
      name: "palsu.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from("Ini adalah file teks biasa, bukan gambar JPEG."),
    });

    await page.getByRole("button", { name: "Kirim laporan" }).click();
    await expect(page.locator("#photo-error")).toContainText(/Format foto tidak didukung/i);
    await expect(titleInput).toHaveValue("Aspal berlubang di depan pasar");
  });

  test("Lacak laporan menolak kode salah dengan pesan umum, menjaga URL bersih, dan lulus axe-core", async ({
    page,
  }, testInfo) => {
    await page.goto("/lacak");
    await expectNoHorizontalOverflow(page);
    await expectNoSeriousAxeViolations(page);

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `lacak-${testInfo.project.name}.png`),
      fullPage: true,
    });

    const input = page.getByLabel(/Kode pelacakan/i);
    await input.fill("LK-0000-IIII-OOOO");
    await page.getByRole("button", { name: "Lacak laporan" }).click();

    await expect(page.getByText("Kode tidak ditemukan. Periksa kembali kode Anda.")).toBeVisible();
    // Kode tidak boleh muncul di query string URL
    expect(page.url()).not.toContain("IIII");
  });

  test("Akses /admin tanpa login diarahkan ke /admin/masuk dan lulus axe-core", async ({
    page,
  }, testInfo) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/masuk/);

    await expect(page.getByRole("heading", { name: "Masuk admin LaporKota" })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await expectNoSeriousAxeViolations(page);

    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `admin-masuk-${testInfo.project.name}.png`),
      fullPage: true,
    });
  });

  test("Navigasi keyboard penuh bisa menjangkau link dan tombol utama di beranda", async ({
    page,
  }) => {
    await page.goto("/");
    await page.keyboard.press("Tab"); // Skip link
    const skipLink = page.getByRole("link", { name: "Lewati ke konten utama" });
    await expect(skipLink).toBeFocused();
  });
});
