import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import sharp from "sharp";

const adminEmail = process.env.ADMIN_EMAIL || "admin@laporkota.example";
const adminPassword = process.env.ADMIN_PASSWORD || "@admin123";

test.describe("Alur penuh E2E warga & admin (buat laporan, lacak, admin ubah status, foto)", () => {
  test("Kirim laporan tanpa foto → lacak kode benar → admin ubah status hingga SELESAI → riwayat tampil di /lacak", async ({
    page,
  }, testInfo) => {
    const uniqueSuffix = `${Date.now()}-${testInfo.project.name}`;
    const reportTitle = `Aspal berlubang uji E2E ${uniqueSuffix}`;

    // 1. Warga kirim laporan tanpa foto
    await page.goto("/lapor");
    await page.getByRole("radio", { name: /Jalan dan trotoar/i }).check();
    await page.getByLabel(/Judul laporan/i).fill(reportTitle);
    await page
      .getByLabel(/Deskripsi kondisi/i)
      .fill("Lubang aspal cukup dalam di lajur kiri jalan sejak tiga hari yang lalu.");
    await page.getByLabel(/Kecamatan/i).selectOption("Rajabasa");
    await page
      .getByLabel(/Detail lokasi atau patokan/i)
      .fill("Depan minimarket Jl. Z.A. Pagar Alam");

    await page.getByRole("button", { name: "Kirim laporan" }).click();

    await expect(page.getByRole("heading", { name: "Laporan terkirim" })).toBeVisible({
      timeout: 15000,
    });
    const trackingCode =
      (await page.getByTestId("tracking-code-value").textContent())?.trim() ?? "";
    expect(trackingCode).toMatch(/^LK-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/);

    // 2. Warga lacak kode salah dulu lalu kode benar
    await page.goto("/lacak");
    await page.getByLabel(/Kode pelacakan/i).fill("LK-9999-XXXX-YYYY");
    await page.getByRole("button", { name: "Lacak laporan" }).click();
    await expect(page.getByText("Kode tidak ditemukan. Periksa kembali kode Anda.")).toBeVisible();

    await page.getByLabel(/Kode pelacakan/i).fill(trackingCode);
    await page.getByRole("button", { name: "Lacak laporan" }).click();

    await expect(page.getByRole("heading", { name: reportTitle })).toBeVisible();
    await expect(page.getByText("Menunggu ditinjau").first()).toBeVisible();

    // 3. Admin login dan ubah status: MENUNGGU -> DITINJAU -> DIPROSES -> SELESAI
    await page.goto("/admin/masuk");
    await page.getByLabel(/Email/i).fill(adminEmail);
    await page.getByLabel(/Kata sandi/i).fill(adminPassword);
    await page.getByRole("button", { name: "Masuk" }).click();

    await expect(page).toHaveURL(/\/admin$/);
    const axeAdmin = await new AxeBuilder({ page }).analyze();
    expect(
      axeAdmin.violations.filter((v) => v.impact === "serious" || v.impact === "critical")
    ).toEqual([]);

    // Cari laporan baru
    await page.getByPlaceholder("Cari judul laporan…").fill(reportTitle);
    await page.getByRole("button", { name: "Cari" }).click();

    // Klik laporan yang terlihat (di mobile membuka halaman detail, di desktop memuat panel kanan)
    await page.locator(`a:visible:has-text("${reportTitle}")`).first().click();

    // Coba DITOLAK tanpa alasan -> ditolak UI
    await page.getByRole("button", { name: "Tolak laporan" }).click();
    await expect(page.getByText(/Alasan wajib diisi/i)).toBeVisible();

    // MENUNGGU -> DITINJAU
    await page.getByLabel(/Catatan tindak lanjut/i).fill("Lokasi laporan sudah diverifikasi.");
    await page.getByRole("button", { name: "Tandai ditinjau" }).click();
    await expect(page.getByRole("status")).toContainText("Status diubah ke Ditinjau");

    // DITINJAU -> DIPROSES
    await page.getByLabel(/Catatan tindak lanjut/i).fill("Penanganan tambal sulam dijadwalkan.");
    await page.getByRole("button", { name: "Mulai proses" }).click();
    await expect(page.getByRole("status")).toContainText("Status diubah ke Diproses");

    // DIPROSES -> SELESAI (lewat dialog konfirmasi)
    await page
      .getByLabel(/Catatan tindak lanjut/i)
      .fill("Lubang jalan selesai ditambal dan diratakan kembali.");
    await page.getByRole("button", { name: "Tandai selesai" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Simpan status" }).click();
    await expect(page.getByRole("status")).toContainText("Status diubah ke Selesai");

    // Status terminal tidak menampilkan kontrol ubah status
    await expect(page.getByText(/berstatus akhir/i)).toBeVisible();
    await expect(page.getByRole("button", { name: "Tolak laporan" })).toHaveCount(0);

    // 4. Lacak kembali sebagai warga dan verifikasi riwayat tampil lengkap
    await page.goto("/lacak");
    await page.getByLabel(/Kode pelacakan/i).fill(trackingCode);
    await page.getByRole("button", { name: "Lacak laporan" }).click();

    await expect(
      page.getByText("Lubang jalan selesai ditambal dan diratakan kembali.")
    ).toBeVisible();
    await expect(page.getByText("Penanganan tambal sulam dijadwalkan.")).toBeVisible();
  });

  test("Kirim laporan valid dengan foto dan foto tampil di /lacak", async ({ page }, testInfo) => {
    const jpegBuffer = await sharp({
      create: {
        width: 800,
        height: 600,
        channels: 3,
        background: { r: 11, g: 107, b: 77 },
      },
    })
      .jpeg()
      .toBuffer();

    await page.goto("/lapor");
    await page.getByRole("radio", { name: /Lampu jalan/i }).check();
    await page
      .getByLabel(/Judul laporan/i)
      .fill(`Lampu PJU padam E2E ${Date.now()}-${testInfo.project.name}`);
    await page
      .getByLabel(/Deskripsi kondisi/i)
      .fill("Dua titik lampu PJU di persimpangan padam sejak kemarin malam.");
    await page.getByLabel(/Kecamatan/i).selectOption("Sukarame");
    await page.getByLabel(/Detail lokasi atau patokan/i).fill("Simpang Jl. Ryacudu dekat gerbang");

    await page.locator('input[type="file"]').setInputFiles({
      name: "lampu-rusak.jpg",
      mimeType: "image/jpeg",
      buffer: jpegBuffer,
    });

    await page.getByRole("button", { name: "Kirim laporan" }).click();
    await expect(page.getByRole("heading", { name: "Laporan terkirim" })).toBeVisible({
      timeout: 15000,
    });

    const trackingCode =
      (await page.getByTestId("tracking-code-value").textContent())?.trim() ?? "";

    await page.goto("/lacak");
    await page.getByLabel(/Kode pelacakan/i).fill(trackingCode);
    await page.getByRole("button", { name: "Lacak laporan" }).click();

    await expect(page.getByAltText(/Foto lampiran bukti laporan/i)).toBeVisible();
  });
});
