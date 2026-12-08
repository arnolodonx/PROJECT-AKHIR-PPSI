# Catatan Keputusan Arsitektur & Desain (DECISIONS)

Dokumen ini mencatat keputusan arsitektur, penyimpangan atau klarifikasi antara `PRD-LaporKota.md` dan spesifikasi antarmuka, serta verifikasi kontras warna WCAG AA.

## 1. Status `DESIGN.md`

- **Temuan:** File `DESIGN.md` tidak ditemukan di repositori saat inisialisasi proyek (hanya terdapat `PRD-LaporKota.md`).
- **Keputusan:** Struktur halaman, urutan alur, sistem desain "rambu kota" (warna, tipografi, bentuk, komponen khas `TrackingSign`, daftar larangan, dan lantai kualitas) mengikuti spesifikasi detail pada bagian 7–10 permintaan proyek dan bagian 13 `PRD-LaporKota.md`.
- **Dampak:** Tidak ada konflik struktural; `docs/DESIGN_PLAN.md` menjadi rujukan wireframing, token final, dan hasil kritik desain sebelum implementasi UI.

## 2. Stack & Versi

- **Next.js App Router (16.x) + React 19 + TypeScript Strict:** Menggunakan Server Components untuk pembacaan data aman dan Server Actions / Route Handlers (`POST`) untuk mutasi dan pelacakan kode tanpa menempatkan token pada URL.
- **Tailwind CSS v4:** Seluruh token warna, tipografi, radius, dan spacing didefinisikan sebagai CSS variables di `src/app/globals.css` dan dipetakan ke `@theme inline`.
- **Zod v4 & Sharp:** Validasi skema bersama di client dan server via Zod; pemrosesan gambar di server menggunakan `sharp` (validasi magic bytes, resize max 1600px, konversi ke WebP, hapus EXIF/GPS).

## 3. Keamanan Kode Pelacakan & Akses Data

- **Format Kode:** `LK-XXXX-XXXX-XXXX` menggunakan alfabet Crockford Base32 (`0123456789ABCDEFGHJKMNPQRSTVWXYZ`, 32 karakter, tanpa `I`, `L`, `O`, `U`), 12 karakter acak = 60 bit entropi melalui `crypto.randomBytes`.
- **Penyimpanan:** Hanya hash SHA-256 (`tracking_code_hash`) yang disimpan pada tabel `reports`. Kode asli ditampilkan satu kali di halaman konfirmasi hasil submit `POST`.
- **Pelacakan via POST:** Halaman `/lacak` mengirimkan kode via Server Action (`POST`) agar kode tidak pernah muncul pada query string URL, riwayat browser, atau log akses HTTP.
- **RLS & Service Role:** Publik (`anon`) tidak diberi izin `SELECT`/`INSERT`/`UPDATE` langsung ke `reports` maupun `status_history`. Akses warga hanya melalui Server Action / server module (`import "server-only"`) menggunakan `SUPABASE_SERVICE_ROLE_KEY`.
- **Proteksi Rute Admin di Next.js 16 (`src/proxy.ts`):** Next.js 16 mengganti konvensi file `middleware.ts` menjadi `src/proxy.ts` (`export async function proxy`). Rute `/admin/**` dilindungi pada `src/proxy.ts`, dengan verifikasi ulang sesi admin di Server Component (`force-dynamic`) dan di setiap Server Action mutasi.
- **Mode Pembelajaran Lokal Tanpa Supabase/Docker:** Atas permintaan pengguna agar aplikasi prototipe pembelajaran dapat langsung dijalankan dan diuji fitur login serta alurnya secara lokal tanpa perlu setup Supabase Cloud atau Docker, sistem mendukung deteksi otomatis (`isSupabaseConfigured()`). Ketika environment Supabase tidak dikonfigurasi, aplikasi menggunakan autentikasi cookie `HttpOnly` bertanda tangan HMAC-SHA256 (`src/lib/local/auth.ts`), penyimpanan JSON persisten dengan 12 data demo otomatis (`.laporkota-local/db.json`), serta penyajian foto privat bertanda tangan berumur 10 menit (`/api/local-photo`). Seluruh aturan bisnis (transisi status, hashing SHA-256 kode pelacakan, validasi magic bytes + WebP strip EXIF via `sharp`, dan proteksi `/admin/**`) tetap ditegakkan identik.
- **Panjang Catatan Perubahan Status:** Status `SELESAI` mewajibkan catatan hasil minimal **10 karakter**; status `DITOLAK` (Tidak dapat ditindaklanjuti) mewajibkan alasan minimal **5 karakter** agar penolakan singkat yang jelas tetap diterima namun input kosong/asal ditolak baik di `lib/status.ts` maupun di fungsi Postgres `change_report_status`.

## 4. Verifikasi Kontras Warna (WCAG 2.1 AA)

Target minimum WCAG 2.1 AA: **4.5:1** untuk teks normal, **3.0:1** untuk teks besar (≥18pt / 14pt bold) dan elemen UI.

| Pasangan Warna                                             | Penggunaan                          | Rasio Kontras | Status WCAG AA |
| :--------------------------------------------------------- | :---------------------------------- | :-----------: | :------------- |
| `#1F2A2E` (`--aspal`) di atas `#F6F7F5` (`--permukaan`)    | Teks utama di latar halaman         |   13.68 : 1   | Lulus (AAA)    |
| `#1F2A2E` (`--aspal`) di atas `#FFFFFF` (`--kertas`)       | Teks utama di panel & form          |   14.70 : 1   | Lulus (AAA)    |
| `#5E686C` (`--batu`) di atas `#FFFFFF` (`--kertas`)        | Teks sekunder di panel              |   5.72 : 1    | Lulus (AA)     |
| `#5E686C` (`--batu`) di atas `#F6F7F5` (`--permukaan`)     | Teks sekunder di latar halaman      |   5.32 : 1    | Lulus (AA)     |
| `#FFFFFF` di atas `#0B6B4D` (`--hijau-rambu`)              | Tombol utama, header papan kode     |   6.51 : 1    | Lulus (AA)     |
| `#0B6B4D` (`--hijau-rambu`) di atas `#FFFFFF`              | Tautan & teks status Selesai        |   6.51 : 1    | Lulus (AA)     |
| `#0B6B4D` (`--hijau-rambu`) di atas `#F6F7F5`              | Tautan di latar halaman             |   6.06 : 1    | Lulus (AA)     |
| `#1F2A2E` (`--aspal`) di atas `#F2C230` (`--kuning-marka`) | Lencana status Menunggu             |   8.77 : 1    | Lulus (AAA)    |
| `#FFFFFF` di atas `#1F5F8B` (Ditinjau)                     | Lencana status Ditinjau             |   6.84 : 1    | Lulus (AA)     |
| `#FFFFFF` di atas `#B35C00` (Diproses)                     | Lencana status Diproses             |   4.72 : 1    | Lulus (AA)     |
| `#FFFFFF` di atas `#B8322A` (`--merah-rambu`)              | Lencana Tidak dapat ditindaklanjuti |   5.95 : 1    | Lulus (AA)     |
| `#B8322A` (`--merah-rambu`) di atas `#FFFFFF`              | Pesan error validasi di form        |   5.95 : 1    | Lulus (AA)     |
| `#B8322A` (`--merah-rambu`) di atas `#F6F7F5`              | Pesan error di latar halaman        |   5.54 : 1    | Lulus (AA)     |
| `#FFFFFF` di atas `#1F2A2E` (`--aspal`)                    | Header & navigasi mode admin        |   14.70 : 1   | Lulus (AAA)    |

> **Catatan aturan warna `--kuning-marka` (`#F2C230`):** Rasio `#F2C230` di atas putih hanya 1.60:1, sehingga tidak pernah digunakan untuk teks di atas putih atau abu terang; hanya dipakai sebagai latar badge dengan teks `#1F2A2E` dan strip dekoratif bawah pada `TrackingSign`.
> **Catatan status `Diproses` (`#B35C00`):** Jika digunakan sebagai teks di atas `--permukaan` (`#F6F7F5`), rasionya 4.40:1 (sedikit di bawah 4.5:1). Oleh karena itu, status `Diproses` selalu ditampilkan sebagai pill/badge berlatar `#B35C00` dengan teks putih (`4.72:1`) atau berlatar `#FDF3E7` dengan teks `#8A4500` (`6.53:1`) — tidak pernah teks `#B35C00` langsung di atas `#F6F7F5`.
