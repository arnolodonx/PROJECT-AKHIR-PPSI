# Product Requirements Document (PRD)

## LaporKota

**Platform Web untuk Pelaporan dan Pemantauan Fasilitas Publik di Bandar Lampung**

| Informasi | Detail |
| :---- | :---- |
| Status | Draf untuk validasi kelompok dan calon pengguna |
| Versi | 0.2 |
| Tanggal | 24 November 2026 |
| Konteks | Proyek mata kuliah Pengembangan Proyek Sistem Informasi (PPSI) |
| Jenis produk | Prototipe akademik berbasis web |
| Teknologi pilihan | Next.js; rincian layanan pendukung diputuskan sebelum implementasi |

> **Catatan status:** PRD ini menyintesis keputusan percakapan dan usulan produk. Ini belum menjadi bukti bahwa kebutuhan sudah tervalidasi oleh warga atau instansi. Tandai sebagai versi 1.0 setelah kelompok meninjau dan menguji asumsi utamanya.

## 1\. Ringkasan Produk

LaporKota adalah prototipe web yang memungkinkan warga membuat laporan masalah fasilitas publik di Bandar Lampung dan memantau perkembangan laporan melalui kode pelacakan. Admin prototipe meninjau laporan, mengubah statusnya, dan menambahkan catatan tindak lanjut.

Nilai yang diuji adalah apakah laporan dengan kategori, lokasi, bukti, dan status yang tercatat dalam satu alur lebih mudah dibuat dan dipantau. LaporKota adalah prototipe akademik dan tidak mengirim laporan ke kanal pemerintah resmi atau menjamin perbaikan di lapangan.

## 2\. Masalah dan Konteks

Warga dapat menemukan masalah pada fasilitas publik, tetapi pelaporan dan pembaruan status dapat tersebar di berbagai kanal. Sistem ini memusatkan proses pelaporan dan pemantauan dalam satu prototipe agar warga dapat menyampaikan informasi terstruktur dan admin dapat menunjukkan status terakhir.

Konteks yang perlu diperhatikan:

- Dinas Bina Marga dan Bina Konstruksi Provinsi Lampung mengarahkan laporan jalan rusak melalui Lampung-In. SP4N-LAPOR\! juga menerima pengaduan terkait layanan pemerintah daerah.  
- Penelitian tentang sistem pelaporan kerusakan jalan di Bandar Lampung sudah pernah dipublikasikan. LaporKota karena itu tidak boleh dipresentasikan sebagai sistem kota pertama atau pengganti kanal resmi.  
- Fasilitas dapat berada di bawah kewenangan pengelola yang berbeda. Prototipe harus menggunakan data simulasi atau data yang batas kewenangannya sudah diperiksa.

Referensi konteks:

- [Dinas Bina Marga dan Bina Konstruksi Provinsi Lampung](https://dinasbmbk.lampungprov.go.id/)  
- [FAQ SP4N-LAPOR\! Lampung](https://lampung.lapor.go.id/faq)  
- [Penelitian sistem pelaporan kerusakan jalan di Bandar Lampung](https://journal.ibrahimy.ac.id/index.php/icorhestech/article/download/5697/2432)

## 3\. Batas Produk dan Hubungannya dengan Proyek PCD

Nama dan konteks fasilitas publik boleh sama dengan proyek PCD kelompok, tetapi kedua aplikasi memiliki fungsi berbeda:

| Proyek | Fungsi utama |
| :---- | :---- |
| PCD | Menggunakan YOLOv8 untuk mendeteksi/ mengklasifikasikan kerusakan dari gambar. |
| PPSI — LaporKota | Mengelola laporan warga, lokasi, verifikasi admin, status, dan catatan tindak lanjut. Tidak menggunakan model deteksi. |

Di LaporKota, foto adalah lampiran bukti untuk dilihat manusia. Tidak ada label hasil prediksi YOLOv8, inferensi AI, atau klaim deteksi otomatis. Integrasi antara dua aplikasi tidak termasuk MVP.

## 4\. Tujuan, Bukan Tujuan, dan Ukuran Keberhasilan

### Tujuan

1. Warga dapat membuat laporan fasilitas publik dengan informasi yang cukup untuk ditinjau.  
2. Warga dapat memantau laporan menggunakan kode pelacakan.  
3. Admin dapat meninjau laporan dan mencatat perubahan status.  
4. Kelompok dapat mendemonstrasikan alur warga dan admin dengan data contoh yang realistis.

### Bukan tujuan

- Menggantikan Lampung-In, SP4N-LAPOR\!, atau kanal pemerintah lainnya.  
- Menjanjikan laporan diterima atau ditindaklanjuti instansi pemerintah.  
- Mengukur kondisi seluruh fasilitas publik di Bandar Lampung.  
- Mendeteksi kerusakan otomatis dengan AI atau YOLOv8.  
- Menentukan instansi yang berwenang secara otomatis.

### Ukuran keberhasilan prototipe

- Lima dari lima skenario demo utama dapat diselesaikan: kirim laporan valid, validasi input gagal, lacak kode yang benar, kode tidak dikenal, dan admin memperbarui status.  
- Sebagai target uji kegunaan awal, minimal empat dari lima peserta uji dapat membuat laporan dan melihat statusnya tanpa bantuan. Target ini adalah usulan untuk pengujian kelas, bukan klaim hasil yang sudah dicapai.  
- Perubahan status yang dilakukan admin tercatat dan tampil pada halaman pelacakan laporan yang sama.  
- Antarmuka diuji pada setidaknya satu ukuran ponsel dan satu ukuran desktop.

## 5\. Pengguna dan Kebutuhan

### Warga / Pelapor

Ingin mengirim laporan dengan cepat, menyertakan lokasi yang mudah dikenali, dan mengetahui perkembangan tanpa harus menghubungi admin berulang kali.

### Admin prototipe

Ingin melihat laporan baru, memeriksa kecukupan informasinya, mengubah status, dan menambahkan penjelasan singkat.

### Asumsi akses

- Warga tidak perlu membuat akun pada MVP. Setelah laporan tersimpan, sistem memberi kode pelacakan acak yang sulit ditebak.  
- Admin harus masuk sebelum membuka dashboard atau mengubah laporan.  
- Prototipe tidak meminta NIK, alamat rumah, nomor telepon, atau identitas sensitif.

## 6\. Ruang Lingkup MVP

### Kategori laporan

Batasi kategori awal menjadi empat kelompok:

1. Jalan dan trotoar  
2. Lampu jalan  
3. Drainase  
4. Fasilitas umum lain (contoh: taman atau halte)

Admin dapat mengubah kategori pada data demo. Jangan menambah kategori baru selama MVP tanpa alasan kebutuhan yang jelas.

### Fitur P0 — wajib untuk demo

1. **Beranda dan petunjuk** — menjelaskan bahwa LaporKota adalah prototipe akademik dan memberi akses ke form, pelacakan, serta kanal resmi yang relevan jika sudah diverifikasi.  
2. **Form laporan** — judul, kategori, deskripsi, kecamatan/kelurahan atau alamat lokasi, detail lokasi, tanggal kejadian (opsional), dan satu foto opsional.  
3. **Pembuatan kode pelacakan** — menghasilkan token acak yang tidak memuat nomor urut/ID internal dan hanya ditampilkan kepada pelapor saat pengiriman berhasil.  
4. **Pelacakan privat** — pelapor memasukkan kode untuk melihat detail dan riwayat status. Data kontak/identitas tidak ditampilkan karena tidak dikumpulkan.  
5. **Dashboard admin** — daftar laporan, filter status/kategori, detail, dan pembaruan status.  
6. **Riwayat status** — setiap perubahan menyimpan status, waktu, dan catatan admin; status terbaru ditampilkan untuk pelapor.  
7. **Validasi dan keadaan UI** — pesan validasi, berhasil, gagal, memuat, dan kosong yang jelas.

### Fitur P1 — hanya dikerjakan bila waktu cukup

- Penanda lokasi interaktif pada peta.  
- Foto setelah perbaikan sebagai bukti penyelesaian.  
- Deteksi laporan yang mungkin duplikat untuk ditinjau admin.  
- Ringkasan jumlah laporan per kategori/status pada dashboard.

### Di luar cakupan

- Login warga, profil warga, atau laporan anonim terhadap identitas yang dikumpulkan.  
- Komentar/chat dua arah, notifikasi WhatsApp/SMS/email, SLA resmi, dan eskalasi instansi.  
- Integrasi Lampung-In, SP4N-LAPOR\!, sistem dinas, atau peta/aset resmi.  
- Penugasan petugas lapangan, jadwal perbaikan, inventaris, dan manajemen pekerjaan konstruksi.  
- Feed publik lengkap atau peta publik laporan yang dapat mengungkap lokasi sensitif.  
- Pembayaran, aplikasi native, AI/YOLOv8, dan klaim operasional.

## 7\. Alur Produk

### Membuat laporan

1. Warga membuka beranda dan membaca keterangan prototipe.  
2. Warga mengisi kategori, lokasi, deskripsi, dan lampiran opsional.  
3. Sistem memvalidasi input dan menyimpan laporan.  
4. Sistem menampilkan konfirmasi dan kode pelacakan satu kali. Warga diminta menyimpan kode tersebut.  
5. Warga memakai kode itu pada halaman pelacakan untuk melihat status.

### Meninjau laporan

1. Admin masuk ke dashboard.  
2. Admin melihat laporan baru dan membuka detail.  
3. Admin dapat menandai laporan **Ditinjau**, **Diproses**, **Selesai**, atau **Tidak dapat ditindaklanjuti**.  
4. Untuk status **Tidak dapat ditindaklanjuti**, admin wajib memberi alasan singkat.  
5. Sistem mencatat perubahan di riwayat dan memperbarui halaman pelacakan.

## 8\. Status dan Aturan Bisnis

### Status yang ditampilkan

- **Menunggu ditinjau** — laporan baru tersimpan.  
- **Ditinjau** — admin sudah memeriksa informasi laporan.  
- **Diproses** — pada prototipe, admin mencatat bahwa laporan masuk ke tahap penanganan simulasi.  
- **Selesai** — admin menutup laporan dan menambahkan catatan hasil.  
- **Tidak dapat ditindaklanjuti** — admin menutup laporan dengan alasan wajib.

### Transisi yang diizinkan

`Menunggu ditinjau → Ditinjau atau Tidak dapat ditindaklanjuti`

`Ditinjau → Diproses atau Tidak dapat ditindaklanjuti`

`Diproses → Selesai atau Ditinjau`

Status terminal **Selesai** dan **Tidak dapat ditindaklanjuti** tidak dapat diubah kembali pada MVP. Jika perlu koreksi demo, admin dapat membuat laporan baru atau mengubah data lewat mekanisme pengembangan, bukan lewat alur pengguna.

### Aturan lainnya

- Kategori, deskripsi, dan lokasi wajib; foto opsional.  
- Lokasi disimpan sebagai teks terstruktur; koordinat tidak wajib pada MVP.  
- Kode pelacakan harus acak, tidak mudah ditebak, dan tidak sama dengan ID database.  
- Kode tidak valid menampilkan pesan umum tanpa membocorkan apakah suatu ID internal ada.  
- Catatan admin ditulis dengan asumsi akan dibaca pelapor; jangan memasukkan data internal atau data pribadi.  
- Foto dibatasi pada format gambar yang diizinkan dan ukuran maksimum yang ditetapkan tim sebelum implementasi.  
- Jika laporan yang sama dikirim berulang, admin dapat menandai duplikat dalam catatan; penggabungan otomatis tidak dilakukan.

## 9\. User Stories dan Kriteria Penerimaan

### Warga

**US-01 — Mengirim laporan**  
Sebagai warga, saya ingin mengirim kategori, lokasi, deskripsi, dan bukti opsional agar masalah dapat dipahami admin.

- [ ] Sistem menolak pengiriman jika kategori, deskripsi, atau lokasi wajib kosong.  
- [ ] Sistem menerima laporan tanpa foto.  
- [ ] Setelah sukses, warga melihat konfirmasi dan kode pelacakan.  
- [ ] Jika penyimpanan gagal, sistem memberi pesan gagal dan tidak menampilkan konfirmasi sukses.

**US-02 — Melacak laporan**  
Sebagai pelapor, saya ingin memakai kode pelacakan untuk melihat status tanpa mendaftar akun.

- [ ] Kode valid menampilkan laporan dan status terbaru.  
- [ ] Kode tidak valid menampilkan pesan yang jelas dan tidak menampilkan detail laporan lain.  
- [ ] Pelapor dapat melihat riwayat status, waktu, dan catatan yang layak dibagikan.

**US-03 — Memahami batas layanan**  
Sebagai warga, saya ingin tahu bahwa aplikasi ini prototipe agar tidak mengira laporan resmi sudah dikirim ke pemerintah.

- [ ] Beranda dan konfirmasi menyatakan bahwa ini prototipe akademik.  
- [ ] Aplikasi tidak menyebut “laporan diteruskan ke dinas” kecuali integrasi resmi benar-benar dibuat dan diuji.

### Admin

**US-04 — Mengakses dashboard**  
Sebagai admin, saya ingin masuk ke dashboard agar hanya pengelola yang dapat melihat dan mengubah laporan.

- [ ] Pengguna tanpa sesi admin diarahkan ke halaman masuk.  
- [ ] Aksi perubahan laporan ditolak bila pengguna tidak memiliki peran admin.

**US-05 — Meninjau laporan**  
Sebagai admin, saya ingin membuka detail laporan agar dapat memeriksa lokasi, kategori, dan bukti.

- [ ] Admin dapat mencari/filter berdasarkan status dan kategori.  
- [ ] Admin dapat membuka detail tanpa kehilangan konteks daftar.

**US-06 — Memperbarui status**  
Sebagai admin, saya ingin mengubah status dan menulis catatan agar perkembangan tercatat.

- [ ] Hanya transisi yang diizinkan yang dapat disimpan.  
- [ ] Status “Tidak dapat ditindaklanjuti” dan “Selesai” memerlukan catatan alasan/hasil.  
- [ ] Setiap perubahan tercatat dengan waktu dan muncul di halaman pelacakan.

## 10\. Persyaratan Fungsional

| ID | Persyaratan | Prioritas |
| :---- | :---- | :---- |
| FR-01 | Warga dapat membuat laporan dengan kategori, deskripsi, dan lokasi wajib serta foto opsional. | P0 |
| FR-02 | Sistem membuat kode pelacakan acak yang terpisah dari ID internal. | P0 |
| FR-03 | Pelapor dapat melihat laporan dan riwayat status menggunakan kode pelacakan. | P0 |
| FR-04 | Admin harus terautentikasi untuk melihat dashboard dan mengubah data. | P0 |
| FR-05 | Admin dapat memfilter laporan menurut status dan kategori. | P0 |
| FR-06 | Admin dapat memperbarui status hanya melalui transisi yang diizinkan. | P0 |
| FR-07 | Sistem menyimpan riwayat perubahan status, waktu, dan catatan. | P0 |
| FR-08 | Sistem membatasi format dan ukuran gambar serta menolak lampiran yang tidak valid. | P0 |
| FR-09 | Sistem menampilkan keadaan loading, kosong, sukses, validasi, dan error. | P0 |
| FR-10 | Admin dapat menambahkan bukti penyelesaian atau menandai kemungkinan duplikat. | P1 |
| FR-11 | Dashboard menampilkan statistik ringkas per status/kategori. | P1 |
| FR-12 | Warga dapat memilih titik pada peta interaktif. | P1 |

## 11\. Persyaratan Nonfungsional

- **Responsif:** form, pelacakan, dan dashboard usable pada ponsel dan desktop.  
- **Bahasa:** label dan pesan menggunakan Bahasa Indonesia yang ringkas dan mudah dipahami.  
- **Aksesibilitas dasar:** label input, fokus keyboard terlihat, urutan heading logis, dan kontras teks memadai.  
- **Privasi:** jangan meminta atau menampilkan data pribadi yang tidak diperlukan; kode pelacakan diperlakukan seperti kunci akses laporan.  
- **Keamanan:** validasi input di server; proteksi akses admin; validasi upload berdasarkan isi dan tipe; rahasia konfigurasi tidak di-commit.  
- **Keandalan:** kesalahan jaringan/database tidak boleh terlihat sebagai penyimpanan berhasil.  
- **Kinerja:** kompresi/ukuran gambar dibatasi; daftar memakai pagination atau batas jumlah item bila data demo tumbuh.  
- **Ketersediaan:** untuk penilaian, layanan demo harus dapat dijalankan atau diakses saat presentasi; target SLA produksi tidak ditetapkan.

## 12\. Data yang Dikelola

### Report

- ID internal  
- Token/kode pelacakan acak  
- Judul, kategori, deskripsi  
- Kecamatan/kelurahan, alamat atau deskripsi titik lokasi  
- Koordinat opsional untuk fitur peta  
- Referensi foto opsional  
- Status saat ini  
- Waktu dibuat dan diperbarui

### Status history

- ID laporan  
- Status sebelumnya dan baru  
- Catatan admin  
- Waktu perubahan  
- Admin yang melakukan perubahan

### Admin

- ID admin  
- Kredensial yang dikelola secara aman oleh layanan autentikasi  
- Peran

Data demo sebaiknya memakai lokasi dan foto yang dibuat untuk proyek atau memiliki izin. Jangan mengunggah foto wajah/plat nomor yang tidak diperlukan.

## 13\. UX dan Halaman yang Diperlukan

1. **Beranda:** nama produk, ringkasan fungsi, tombol buat laporan/lacak laporan, batasan prototipe.  
2. **Form laporan:** instruksi lokasi, kategori, deskripsi, unggah foto, validasi.  
3. **Konfirmasi:** kode pelacakan yang mudah disalin/disimpan dan penjelasan bahwa kode hanya ditampilkan sekali.  
4. **Lacak laporan:** input kode, ringkasan laporan, status terkini, riwayat.  
5. **Masuk admin:** form masuk tanpa pendaftaran admin publik.  
6. **Dashboard admin:** jumlah/daftar laporan, filter, detail dan kontrol status.

Google Stitch menjadi sumber visual untuk komponen, warna, tipografi, dan tata letak. Implementasi harus mengikuti desain yang disetujui; jangan menambah fitur visual yang mengubah alur tanpa pembaruan PRD.

## 14\. Teknologi dan Batas Implementasi

- Next.js dan TypeScript untuk aplikasi web.  
- Tailwind CSS dapat dipakai bila familiar bagi tim.  
- Database, autentikasi, dan penyimpanan gambar dipilih setelah membandingkan kemudahan integrasi, batas layanan gratis, dan kebutuhan deploy.  
- Jangan menambahkan peta interaktif pada MVP sebelum alur teks dan pelacakan selesai.  
- Rancangan API dan skema rinci dibuat setelah pilihan layanan data diputuskan.

## 15\. Rencana Pengujian

Pengujian memeriksa perilaku yang dialami pengguna, bukan struktur internal kode.

1. Laporan valid tersimpan dan menghasilkan kode pelacakan.  
2. Form menolak kolom wajib kosong serta format/ukuran gambar yang tidak diterima.  
3. Kode benar membuka laporan yang sesuai; kode salah tidak membocorkan laporan lain.  
4. Pengguna tanpa hak admin tidak dapat membuka dashboard atau mengubah status.  
5. Transisi status valid berhasil; transisi tidak valid ditolak.  
6. Alasan wajib diminta untuk penolakan dan catatan hasil wajib untuk penyelesaian.  
7. Status baru dan catatan tampil di riwayat pelacakan.  
8. Loading, data kosong, keberhasilan, dan kegagalan tampil dengan benar.  
9. Form dan dashboard dapat digunakan pada tampilan ponsel dan desktop.  
10. Uji kegunaan awal dilakukan pada 5 orang; catat titik bingung dan revisi label/alur berdasarkan temuan.

## 16\. Risiko, Asumsi, dan Mitigasi

| Risiko/asumsi | Dampak | Mitigasi |
| :---- | :---- | :---- |
| Kanal serupa dan penelitian sebelumnya sudah ada | Klaim kebaruan berlebihan | Presentasikan LaporKota sebagai prototipe proses dan batasi klaim; jelaskan nilai yang diuji. |
| Pembagian kewenangan kota/provinsi berbeda | Laporan dapat salah diarahkan | Gunakan data demo; jangan mengklaim rute instansi otomatis atau resmi. |
| Cakupan “semua fasilitas publik” terlalu besar | MVP melebar | Batasi empat kategori dan area demo yang jelas. |
| Pelacakan dengan token dapat disalahgunakan bila token mudah ditebak | Laporan orang lain terbuka | Gunakan token acak berentropi memadai, jangan tampilkan di URL publik/log yang mudah dibagikan. |
| Peta, foto, dan database meningkatkan kompleksitas | Waktu pengerjaan habis untuk integrasi | Dahulukan pelaporan dan pelacakan; peta interaktif menjadi P1. |
| Pengguna mengira laporan benar-benar masuk ke instansi | Ekspektasi keliru | Tampilkan keterangan prototipe secara konsisten dan sediakan rujukan kanal resmi bila sesuai. |
| Foto berisi wajah/plat nomor atau data sensitif | Risiko privasi | Beri petunjuk unggah, minimalkan retensi, dan gunakan data simulasi untuk demo. |

## 17\. Keputusan Terbuka

1. **Wilayah demo:** pilih kecamatan/kelurahan atau beberapa titik contoh; jangan mengklaim cakupan operasional seluruh kota.  
2. **Lokasi:** MVP menggunakan teks terstruktur; tim dapat menaikkan peta menjadi P0 hanya bila waktu dan layanan peta sudah dipastikan.  
3. **Foto:** tetapkan batas ukuran dan format setelah layanan penyimpanan dipilih.  
4. **Data:** pilih antara database sungguhan untuk demo atau penyimpanan lokal; keputusan harus mempertimbangkan kemampuan deploy dan persistensi.  
5. **Validasi pengguna:** wawancarai 3–5 warga/mahasiswa dan, jika memungkinkan, satu pihak yang memahami proses fasilitas. Catat jawaban dan ubah asumsi PRD berdasarkan temuan.  
6. **Kanal resmi:** verifikasi nama/tautan kanal yang akan dicantumkan sebelum rilis demo.

## 18\. Tahap Kerja Setelah PRD

1. Kelompok menyepakati P0, status, serta batas data demo.  
2. Validasi masalah dan alur dengan calon pengguna; revisi asumsi.  
3. Bekukan PRD versi 1.0 untuk menjadi sumber kebenaran desain dan implementasi.  
4. Buat desain Google Stitch untuk enam halaman pada bagian UX.  
5. Scaffolding Next.js dan implementasikan satu alur vertikal: buat laporan → lacak → admin ubah status → lacak kembali.  
6. Jalankan skenario pengujian, audit keamanan/produksi dasar, lalu deploy dan siapkan demo.

---

**Definisi MVP selesai:** seorang warga dapat membuat laporan dan menyimpan kode pelacakan; admin dapat masuk, meninjau, dan memperbarui status dengan catatan; pelapor dapat melihat perubahan tersebut tanpa akun; skenario validasi, akses, dan error utama telah diperiksa; dan demo secara jelas menyatakan bahwa ini prototipe akademik.