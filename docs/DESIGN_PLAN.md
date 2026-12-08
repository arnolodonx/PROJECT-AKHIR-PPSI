# Rencana Desain LaporKota — Konsep "Rambu Kota"

Dokumen ini merinci sistem token desain final, struktur tata letak (wireframe ASCII mobile 390px dan desktop 1440px), rasionalisasi keputusan, serta evaluasi kritis terhadap daftar larangan UI generik (Bagian 7.7 & 11).

---

## 1. Token Desain Final

### 1.1 Warna

```css
:root {
  --aspal: #1f2a2e; /* teks utama, header admin */
  --permukaan: #f6f7f5; /* latar halaman abu dingin */
  --kertas: #ffffff; /* permukaan form dan panel */
  --hijau-rambu: #0b6b4d; /* aksi utama, link, papan kode */
  --hijau-rambu-hover: #08543c;
  --kuning-marka: #f2c230; /* aksen hemat: status Menunggu, strip marka */
  --merah-rambu: #b8322a; /* error dan status DITOLAK */
  --merah-rambu-bg: #fdf2f2; /* latar ringkasan error */
  --biru-tinjau: #1f5f8b; /* status DITINJAU */
  --oranye-proses: #b35c00; /* status DIPROSES */
  --batu: #5e686c; /* teks sekunder */
  --garis: #d9dddb; /* border panel, input, tabel */
}
```

### 1.2 Tipografi

- **Font Utama:** `Plus Jakarta Sans` (`next/font/google`, bobot `400`, `600`, `700`, `display: "swap"`).
- **Font Kode Pelacakan:** `Overpass Mono` (`next/font/google`, bobot `600`, `700`, `display: "swap"`). Hanya untuk komponen `TrackingSign` dan input kode pelacakan.
- **Skala Modular (rasio 1.25 dari dasar 16px):**
  - `--text-sm`: `0.875rem` (14px) — teks bantuan, metadata tabel (tidak untuk input).
  - `--text-base`: `1rem` (16px) — teks isi & seluruh `<input>` / `<select>` / `<textarea>` (mencegah auto-zoom iOS).
  - `--text-lg`: `1.25rem` (20px) — subjudul seksi (`h3`).
  - `--text-xl`: `1.563rem` (25px) — judul bagian (`h2`).
  - `--text-2xl`: `1.953rem` (31px) — judul halaman (`h1` mobile).
  - `--text-3xl`: `2.441rem` (39px) — judul hero desktop (`h1`).
- **Line-height:** `1.6` untuk teks isi, `1.2` untuk heading. Lebar baca paragraf dibatasi `max-w-[70ch]`.
- **Angka:** `tabular-nums` wajib di tabel admin dan penghitung karakter.

### 1.3 Bentuk, Kedalaman, Ikon, dan Spacing

- **Radius berjenjang:**
  - `--radius-control`: `6px` (tombol, input, badge)
  - `--radius-panel`: `10px` (panel form, kartu detail, dialog)
  - `--radius-sign`: `14px` (papan kode `TrackingSign`)
- **Kedalaman:** Pemisahan menggunakan border `1px solid var(--garis)` dan kontras `--permukaan` vs `--kertas`. Satu-satunya elemen berbayang adalah `TrackingSign` (`0 8px 20px -6px rgba(31, 42, 46, 0.25)`).
- **Ikon:** `lucide-react`, `size={20}`, `strokeWidth={1.75}`.
- **Spacing (kelipatan 4px):** `--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-6: 24px`, `--space-8: 32px`, `--space-12: 48px`, `--space-16: 64px`.

---

## 2. Wireframe ASCII Tiap Halaman

### 2.1 Beranda `/`

**Mobile (390px):**

```text
+-----------------------------------+
| [Skip ke konten utama]            |
| LaporKota   [Buat] [Lacak]        |  <- header kertas + garis bawah
+-----------------------------------+
|                                   |
| Laporkan jalan rusak, lampu mati, |
| atau saluran tersumbat di         |
| Bandar Lampung                    |
|                                   |
| Sampaikan keluhan fasilitas umum  |
| secara terstruktur dan pantau     |
| perkembangannya dengan kode.      |
|                                   |
| [ Buat laporan ]  (hijau-rambu)   |
| [ Lacak laporan ] (outline)       |
|                                   |
| +-------------------------------+ |
| | CONTOH KODE                   | |
| | +---------------------------+ | |
| | |     LK-7K3M-9P2R-4W8N     | | | <- TrackingSign (hijau, bingkai
| | +---------------------------+ | |    putih 3px, strip kuning)
| |===============================| |
| +-------------------------------+ |
|                                   |
| Cara kerja                        |
| 1. Isi laporan                    |
|    Pilih kategori, jelaskan...    |
| 2. Simpan kode                    |
|    Catat kode pelacakan unik...   |
| 3. Pantau status                  |
|    Masukkan kode kapan saja...    |
|                                   |
| Kategori laporan                  |
| [ikon] Jalan dan trotoar          |
|        Lubang di jalan, trotoar   |
| [ikon] Lampu jalan ...            |
| [ikon] Drainase ...               |
| [ikon] Fasilitas umum lain ...    |
|                                   |
| +-------------------------------+ |
| | Keterangan prototipe          | |
| | LaporKota adalah prototipe... | |
| | Kanal resmi:                  | |
| | - Lampung-In                  | |
| | - SP4N-LAPOR! Lampung         | |
| +-------------------------------+ |
+-----------------------------------+
```

**Desktop (1440px, kontainer maks 1040px):**

```text
+-----------------------------------------------------------------------+
| LaporKota (Bandar Lampung)               [Buat laporan] [Lacak] [Admin]|
+-----------------------------------------------------------------------+
|                                                                       |
|  Laporkan jalan rusak, lampu mati,       +-------------------------+  |
|  atau saluran tersumbat di               | CONTOH KODE             |  |
|  Bandar Lampung                          | +---------------------+ |  |
|                                          | | LK-7K3M-9P2R-4W8N   | |  |
|  Satu kalimat penjelas yang lugas.       | +---------------------+ |  |
|                                          |=========================|  |
|  [ Buat laporan ]  [ Lacak laporan ]     +-------------------------+  |
|                                                                       |
|-----------------------------------------------------------------------|
|  Cara kerja                                                           |
|  [1. Isi laporan]      [2. Simpan kode]      [3. Pantau status]       |
|                                                                       |
|-----------------------------------------------------------------------|
|  Kategori yang dapat dilaporkan                                       |
|  [ikon] Jalan dan trotoar — lubang di jalan, trotoar amblas           |
|  [ikon] Lampu jalan       — lampu PJU padam, tiang miring             |
|  [ikon] Drainase          — selokan tersumbat, genangan air           |
|  [ikon] Fasilitas umum    — halte rusak, bangku taman patah           |
|                                                                       |
|  +-----------------------------------------------------------------+  |
|  | Tentang prototipe akademik ini                                  |  |
|  | LaporKota adalah prototipe mata kuliah PPSI dan tidak...        |  |
|  | Rujukan resmi: Lampung-In | SP4N-LAPOR! Lampung                 |  |
|  +-----------------------------------------------------------------+  |
+-----------------------------------------------------------------------+
```

### 2.2 Form Laporan `/lapor` & Konfirmasi

**Mobile (390px) & Desktop (satu kolom maks 640px terpusat):**

```text
+------------------------------------------+
| <- Kembali ke beranda                    |
| Buat laporan fasilitas publik            |
|                                          |
| [Jika error: Ringkasan error (fokus)]    |
|                                          |
| +--------------------------------------+ |
| | 1. Apa masalahnya?                   | |
| |                                      | |
| | Kategori * (radio besar berikon)     | |
| | (o) [ikon] Jalan dan trotoar         | |
| | ( ) [ikon] Lampu jalan               | |
| | ( ) [ikon] Drainase                  | |
| | ( ) [ikon] Fasilitas umum lain       | |
| |                                      | |
| | Judul laporan *                      | |
| | [__________________________________] | |
| |                                      | |
| | Deskripsi kondisi *                  | |
| | [__________________________________] | |
| | [__________________________________] | |
| | Minimal 20 karakter       0 / 1000   | |
| +--------------------------------------+ |
|                                          |
| +--------------------------------------+ |
| | 2. Di mana lokasinya?                | |
| | Kecamatan * [Pilih kecamatan    v]   | |
| | Kelurahan (opsional) [_____________] | |
| | Detail lokasi / patokan *            | |
| | [Depan minimarket Jl. Z.A. Pagar...] | |
| | Tanggal kejadian (opsional) [tgl]    | |
| +--------------------------------------+ |
|                                          |
| +--------------------------------------+ |
| | 3. Ada foto? (opsional)              | |
| | [Pilih foto (JPG/PNG/WebP, maks 2MB)]| |
| | Hindari foto wajah dan plat nomor.   | |
| | (Pratinjau + ukuran + [Hapus foto])  | |
| +--------------------------------------+ |
|                                          |
| [ Kirim laporan ] (sticky bottom mobile) |
+------------------------------------------+
```

**Halaman Konfirmasi (dirender langsung oleh state sukses form — tidak punya rute URL sendiri):**

```text
+------------------------------------------+
| Laporan terkirim                         |
|                                          |
| Simpan kode ini sekarang. Kode hanya     |
| ditampilkan satu kali dan tidak dapat    |
| dipulihkan jika hilang.                  |
|                                          |
| +--------------------------------------+ |
| | KODE PELACAKAN                       | |
| | +----------------------------------+ | |
| | |       LK-8H4P-2M9T-6V3C          | | |
| | +----------------------------------+ | |
| |======================================| |
| +--------------------------------------+ |
|                                          |
| [ Salin kode ]   [ Unduh kode (.txt) ]   |
|                                          |
| +--------------------------------------+ |
| | Catatan: Ini prototipe akademik...   | |
| +--------------------------------------+ |
|                                          |
| [ Lacak laporan sekarang ]  [ Beranda ]  |
+------------------------------------------+
```

### 2.3 Lacak Laporan `/lacak`

**Mobile (390px) & Desktop (maks 760px):**

```text
+-----------------------------------------------+
| Lacak status laporan                          |
|                                               |
| Kode pelacakan                                |
| [ LK-____-____-____        ] [ Lacak laporan ]|
| Tidak peka huruf besar/kecil.                 |
|                                               |
| --- Jika ditemukan: ---                       |
| +-------------------------------------------+ |
| | [StatusBadge: Diproses]                   | |
| | Jalan berlubang di depan Pasar Tugu       | |
| | Kategori: Jalan dan trotoar               | |
| | Lokasi: Tanjung Karang Timur, Jl. Hayam...   | |
| | Dilaporkan: Senin, 7 Des 2026, 14.20 WIB  | |
| | [Foto bukti jika ada - next/image]        | |
| +-------------------------------------------+ |
|                                               |
| Riwayat status                                |
|  (*) Diproses — Selasa, 8 Des 2026, 09.15 WIB |
|   |  Catatan: Jadwal tambal sulam disiapkan   |
|  (o) Ditinjau — Senin, 7 Des 2026, 16.00 WIB  |
|   |  Catatan: Lokasi terverifikasi            |
|  (o) Menunggu ditinjau — Senin, 7 Des, 14.20  |
|   :                                           |
|  ( ) Tahap berikutnya: Selesai atau Ditinjau  | <- samar
+-----------------------------------------------+
```

### 2.4 Masuk Admin `/admin/masuk` & Dashboard `/admin`

**Masuk Admin:** Panel tunggal di tengah (`max-w-[420px]`), email + kata sandi (dengan tombol Tampilkan/Sembunyikan), pesan gagal umum `"Email atau kata sandi salah"`.

**Dashboard Admin Desktop (1440px):**

```text
+-----------------------------------------------------------------------+
| [ASPAL #1F2A2E] LaporKota Admin              [Keluar]                 |
+-----------------------------------------------------------------------+
| Filter: [Semua][Menunggu][Ditinjau][Diproses][Selesai][Ditolak]       |
|         [Kategori v]  [Cari judul laporan...]                         |
+----------------------------------+------------------------------------+
| Daftar Laporan (20/hal)          | Detail Laporan Terpilih            |
|----------------------------------|------------------------------------|
| Judul | Kat | Kec | Status | Umur| [StatusBadge]                      |
| Jl. ZA..|Jln|Rjbs |Menunggu| 2j  | Judul lengkap + deskripsi + foto   |
| Lampu.. |Lmp|Enggl|Diproses| 1h  |------------------------------------|
| ...                              | Perbarui Status                    |
|                                  | Catatan (dibaca pelapor):          |
| [< Sebelumnya] 1 / 2 [Berikut >] | [________________________________] |
|                                  | [Tandai ditinjau] [Tolak laporan]  |
+----------------------------------+------------------------------------+
```

**Dashboard Admin Mobile (390px):**
Daftar bertumpuk (kartu tabel ringkas); mengetuk item membuka `/admin/laporan/[id]` halaman penuh dengan tombol `"Kembali ke daftar"` yang mempertahankan query filter URL.

---

## 3. Alasan Keputusan Desain

1. **Bahasa visual infrastruktur kota:** Latar abu dingin `--permukaan` (#F6F7F5) bukan krem agar terasa seperti beton/kertas formulir layanan sipil yang netral, berpadu dengan `--hijau-rambu` (#0B6B4D) khas papan petunjuk jalan Indonesia dan `--kuning-marka` (#F2C230) sebagai aksen marka.
2. **Satu elemen berbayang (`TrackingSign`):** Memberi hirarki langsung agar warga memusatkan perhatian pada kode pelacakan yang hanya muncul satu kali, sementara seluruh panel lain datar dengan border `--garis` agar bersih dan cepat dipindai.
3. **Alur terfokus per halaman:** Beranda langsung ke tugas, Form dikelompokkan berdasarkan 3 pertanyaan warga alami (Apa, Di mana, Foto), Pelacakan memakai alur rute vertikal (timeline) dengan tahap selanjutnya samar untuk kejelasan posisi.

---

## 4. Tinjauan Kritis Terhadap Daftar Larangan (Bagian 7.7)

Checklist pemeriksaan rancangan terhadap pola UI generik:

- [x] **Tanpa hero angka/statistik/gradien:** Beranda hanya menampilkan judul lugas, 1 kalimat penjelas, 2 tombol aksi, dan contoh `TrackingSign`.
- [x] **Tanpa eyebrow huruf kapital atau kata berwarna/italic di judul:** Heading rata kiri dengan satu warna (`--aspal`) dan satu gaya.
- [x] **Tanpa grid kartu identik berbayang:** Bagian "Cara kerja" adalah daftar bernomor datar; "Kategori" adalah daftar berikon ringkas tanpa kotak kartu berbayang.
- [x] **Tanpa tanda panah `→`, pemisah `A · B · C`, atau label `KATA — frasa`:** Seluruh tombol dan label ditulis langsung dalam Bahasa Indonesia baku santai.
- [x] **Penomoran 1/2/3 hanya pada alur berurutan:** Dipakai pada "Cara kerja" dan urutan pertanyaan form, tidak untuk fitur acak.
- [x] **Tanpa animasi masuk per section atau hover terangkat:** Satu-satunya transisi orkestrasi adalah kemunculan `TrackingSign` di halaman konfirmasi (`<= 300ms`, menghormati `prefers-reduced-motion`).
- [x] **Tanpa copy promosi kosong:** Tidak memakai kata "solusi cerdas", "seamless", "revolusioner", dll.
- [x] **Tanpa dark mode setengah jadi:** Hanya tema terang yang seluruh kontrasnya diverifikasi WCAG AA.

### Revisi dari Draf Awal yang Terasa Generik

1. **Revisi 1 — Tampilan Kategori di Beranda:**
   - _Draf awal:_ Mengelompokkan 4 kategori dalam 4 kartu kotak 2x2 dengan ikon di dalam lingkaran berwarna.
   - _Masalah:_ Terlalu mirip section "Features Bento" template SaaS.
   - _Perbaikan:_ Mengubahnya menjadi daftar terstruktur 2 kolom (desktop) / 1 kolom (mobile) tanpa kotak berbayang, dipisahkan garis tipis `--garis`, dengan ikon 20px stroke 1.75 dan contoh masalah nyata khas Bandar Lampung.
2. **Revisi 2 — Panel Statistik di Beranda & Dashboard P0:**
   - _Draf awal:_ Menyisipkan ringkasan angka total laporan di atas hero atau daftar admin.
   - _Masalah:_ Melanggar daftar larangan 7.7 (hero statistik) dan batas P0/P1 (ringkasan statistik adalah P1).
   - _Perbaikan:_ Menghapus seluruh widget angka ringkasan; fokus beranda pada contoh `TrackingSign` dan fokus admin pada daftar laporan serta filter status/kategori.
3. **Revisi 3 — Label Header Admin:**
   - _Draf awal:_ Badge "BETA / PROTOTYPE" huruf kapital di header.
   - _Masalah:_ Terkesan template AI dan melanggar larangan label eyebrow huruf kapital.
   - _Perbaikan:_ Header admin menggunakan warna `--aspal` solid dengan teks sederhana `LaporKota Admin` (rata kiri) dan keterangan prototipe ditempatkan secara tenang dalam panel penjelasan di beranda serta halaman konfirmasi.

---

## 5. Kritik Desain Berbasis Screenshot (Fase 6 — 390px & 1440px)

Setelah menginspeksi screenshot di `docs/screenshots/` (`beranda`, `lapor`, `lacak`, `admin-masuk`):

1. **Penghapusan elemen tidak perlu:** Kotak dekoratif hijau kecil di samping logo `LaporKota` pada header warga dihapus agar `TrackingSign` tetap menjadi satu-satunya aksen visual khas; tautan `Admin` duplikat di footer warga juga dihapus karena sudah tersedia di header.
2. **Kejelasan hierarki form `/lapor`:** Mengubah `fieldset`/`legend` yang memotong garis atas panel menjadi `<section>` dengan `<h2>` dan garis pembatas bawah tipis agar pemindaian 3 bagian pertanyaan warga lebih terbaca dalam 3 detik.
3. **Tombol sticky mobile `/lapor`:** Mengubah latar sticky bar dari `bg-permukaan/95` menjadi `bg-kertas` solid dengan batas atas tegas agar teks formulir di belakang tombol tidak tampak membayang saat digulir.
4. **Pemangkasan teks:** Memperpendek salinan deskripsi langkah 2 dan langkah 3 pada bagian "Cara kerja" di beranda tanpa menghilangkan kejelasan alur.
