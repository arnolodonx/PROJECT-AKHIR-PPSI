# LaporKota

Prototipe aplikasi web layanan publik untuk pelaporan dan pemantauan fasilitas publik di Bandar Lampung (mata kuliah Pengembangan Proyek Sistem Informasi / PPSI).

> **Batasan prototipe:** LaporKota adalah prototipe akademik dan **tidak** meneruskan laporan ke instansi pemerintah resmi (seperti Lampung-In atau SP4N-LAPOR!).

## Teknologi

- **Framework:** Next.js App Router, TypeScript (`strict`), Tailwind CSS v4
- **Backend & Auth:** Supabase (PostgreSQL dengan RLS, Email+Password Auth khusus admin, Storage bucket privat `report-photos`)
- **Validasi & Pemrosesan:** Zod, `sharp` (resize maks 1600px, konversi WebP, strip EXIF/GPS), `lucide-react`
- **Pengujian:** Vitest + React Testing Library, Playwright (390×844 mobile & 1440×900 desktop), `@axe-core/playwright`

## Prasyarat

- Node.js 22+ & npm 10+
- Proyek Supabase (lokal melalui Supabase CLI + Docker, atau proyek Supabase test terpisah)

## Setup Lokal

1. **Instal dependensi**

   ```bash
   npm install
   ```

2. **Konfigurasi environment variable**

   Salin `.env.example` menjadi `.env.local` dan isi kunci Supabase serta kredensial admin:

   ```bash
   cp .env.example .env.local
   ```

   Variabel yang wajib diisi:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (rahasia server saja)
   - `ADMIN_EMAIL` dan `ADMIN_PASSWORD` (untuk skrip pembuatan akun admin)

3. **Jalankan migrasi database**

   Terapkan file SQL di `supabase/migrations/` ke proyek Supabase Anda (via `supabase db push` / `supabase start` atau SQL Editor).

4. **Buat akun admin & jalankan seed demo**

   ```bash
   npm run admin:create
   npm run seed
   ```

   Kode pelacakan demo untuk pengujian dicetak ke `docs/DEMO_CODES.md` (file ini masuk `.gitignore` dan tidak di-commit).

5. **Jalankan server pengembangan**

   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000).

## Perintah Pengujian & Kualitas

```bash
npm run typecheck      # Pemeriksaan TypeScript strict
npm run lint           # Pemeriksaan ESLint
npm run format:check   # Pemeriksaan format Prettier
npm test               # Unit & component tests (Vitest)
npm run test:coverage  # Laporan cakupan tes (Vitest)
npm run test:e2e       # End-to-end & aksesibilitas (Playwright + axe-core)
npm run build          # Build produksi Next.js
```

## Deploy ke Vercel

1. Hubungkan repositori ke proyek Vercel baru.
2. Tambahkan seluruh environment variable dari `.env.example` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) di pengaturan Environment Variables Vercel.
3. Jangan unggah `.env.local` atau `docs/DEMO_CODES.md`.
4. Jalankan build dengan perintah default Next.js (`npm run build`).
