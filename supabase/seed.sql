-- Seed data demo untuk `supabase db reset` (12 laporan realistis Bandar Lampung)
-- Catatan: untuk kode pelacakan acak baru dan pembuatan docs/DEMO_CODES.md, gunakan `npm run seed`.

DO $$
DECLARE
  v_r1 uuid;
  v_r2 uuid;
  v_r3 uuid;
  v_r4 uuid;
  v_r5 uuid;
  v_r6 uuid;
  v_r7 uuid;
  v_r8 uuid;
  v_r9 uuid;
  v_r10 uuid;
  v_r11 uuid;
  v_r12 uuid;
BEGIN
  -- Hindari duplikasi bila sudah ada data seed
  IF EXISTS (SELECT 1 FROM public.reports WHERE tracking_code_hash = '347b9f7444594a3937aa8009246bbebf51d3839da921bd561c16193d72e6e292') THEN
    RETURN;
  END IF;

  INSERT INTO public.reports (tracking_code_hash, title, category, description, kecamatan, kelurahan, address_detail, incident_date, status, created_at, updated_at)
  VALUES (
    '347b9f7444594a3937aa8009246bbebf51d3839da921bd561c16193d72e6e292',
    'Aspal berlubang cukup dalam di Jl. Z.A. Pagar Alam',
    'JALAN_TROTOAR',
    'Terdapat lubang jalan berdiameter sekitar 70 cm dengan kedalaman 15 cm di lajur kiri arah menuju Bundaran Hajimena. Pengendara motor sering mengerem mendadak terutama saat malam dan hujan.',
    'Rajabasa', 'Rajabasa',
    'Depan minimarket dekat jembatan penyeberangan Jl. Z.A. Pagar Alam, sisi arah utara',
    '2026-12-06', 'MENUNGGU', now() - interval '1 day', now() - interval '1 day'
  ) RETURNING id INTO v_r1;

  INSERT INTO public.status_history (report_id, from_status, to_status, note, changed_by, changed_at)
  VALUES (v_r1, NULL, 'MENUNGGU', 'Laporan diterima oleh sistem dan menunggu peninjauan admin.', NULL, now() - interval '1 day');

  INSERT INTO public.reports (tracking_code_hash, title, category, description, kecamatan, kelurahan, address_detail, incident_date, status, created_at, updated_at)
  VALUES (
    'b9428202110f48509b22865d689bb5ec95fddecfe3bbd804c5890e5bf7ccdd51',
    'Tiga lampu PJU padam total di Jl. Ryacudu',
    'LAMPU_JALAN',
    'Tiga titik lampu penerangan jalan umum padam sejak empat hari terakhir di ruas setelah perempatan. Kondisi jalan menjadi gelap pada malam hari padahal arus kendaraan cukup padat.',
    'Sukarame', 'Korpri Jaya',
    'Sepanjang 150 meter setelah simpang Jl. Ryacudu arah menuju gerbang tol',
    '2026-12-04', 'MENUNGGU', now() - interval '2 days', now() - interval '2 days'
  ) RETURNING id INTO v_r2;

  INSERT INTO public.status_history (report_id, from_status, to_status, note, changed_by, changed_at)
  VALUES (v_r2, NULL, 'MENUNGGU', 'Laporan diterima oleh sistem dan menunggu peninjauan admin.', NULL, now() - interval '2 days');

  INSERT INTO public.reports (tracking_code_hash, title, category, description, kecamatan, kelurahan, address_detail, incident_date, status, created_at, updated_at)
  VALUES (
    'f331efd8767dc63302dec9196000dd91648af723bb1a8754a5ba4efcb897d78a',
    'Saluran air tersumbat sedimen dan sampah di Jl. Ikan Tenggiri',
    'DRAINASE',
    'Drainase di tepi jalan penuh lumpur dan plastik sehingga air meluap ke badan jalan setiap hujan deras lebih dari setengah jam. Bau kurang sedap juga muncul saat siang hari.',
    'Teluk Betung Selatan', 'Pesawahan',
    'Sisi selatan Jl. Ikan Tenggiri depan deretan ruko percetakan',
    '2026-12-05', 'MENUNGGU', now() - interval '2 days', now() - interval '2 days'
  ) RETURNING id INTO v_r3;

  INSERT INTO public.status_history (report_id, from_status, to_status, note, changed_by, changed_at)
  VALUES (v_r3, NULL, 'MENUNGGU', 'Laporan diterima oleh sistem dan menunggu peninjauan admin.', NULL, now() - interval '2 days');

  INSERT INTO public.reports (tracking_code_hash, title, category, description, kecamatan, kelurahan, address_detail, incident_date, status, created_at, updated_at)
  VALUES (
    '1d63b17d85dd5969527af4ced1ecf2b586c85e2979b2b90233ff6090f678fdc4',
    'Paving trotoar amblas di depan pertokoan Jl. Teuku Umar',
    'JALAN_TROTOAR',
    'Sebagian blok paving trotoar amblas sekitar 10 cm di atas saluran utilitas sepanjang 4 meter. Pejalan kaki terpaksa turun ke bahu jalan karena permukaan tidak rata dan licin.',
    'Kedaton', 'Sidodadi',
    'Trotoar sisi timur Jl. Teuku Umar sekitar 50 meter sebelum simpang lampu merah',
    '2026-12-02', 'DITINJAU', now() - interval '4 days', now() - interval '3 days 18 hours'
  ) RETURNING id INTO v_r4;

  INSERT INTO public.status_history (report_id, from_status, to_status, note, changed_by, changed_at)
  VALUES
    (v_r4, NULL, 'MENUNGGU', 'Laporan diterima oleh sistem dan menunggu peninjauan admin.', NULL, now() - interval '4 days'),
    (v_r4, 'MENUNGGU', 'DITINJAU', 'Informasi lokasi dan ukuran kerusakan cukup jelas. Sedang diverifikasi dengan data segmen jalan.', NULL, now() - interval '3 days 18 hours');

  INSERT INTO public.reports (tracking_code_hash, title, category, description, kecamatan, kelurahan, address_detail, incident_date, status, created_at, updated_at)
  VALUES (
    '3f5b3ec6236a88b0ab8bd0ca544f141857f946acebbbe1f738a8e52929bb9e02',
    'Atap halte bus berlubang dan berkarat di Jl. Radin Intan',
    'FASILITAS_UMUM',
    'Lembaran seng atap halte terlepas sebagian di sisi kanan sehingga penumpang kehujanan saat menunggu angkutan. Beberapa baut rangka juga tampak longgar.',
    'Tanjung Karang Pusat', 'Pelita',
    'Halte sisi barat Jl. Radin Intan seberang gedung perkantoran lama',
    '2026-12-01', 'DITINJAU', now() - interval '5 days', now() - interval '4 days 16 hours'
  ) RETURNING id INTO v_r5;

  INSERT INTO public.status_history (report_id, from_status, to_status, note, changed_by, changed_at)
  VALUES
    (v_r5, NULL, 'MENUNGGU', 'Laporan diterima oleh sistem dan menunggu peninjauan admin.', NULL, now() - interval '5 days'),
    (v_r5, 'MENUNGGU', 'DITINJAU', 'Laporan masuk antrean peninjauan untuk pencatatan kondisi rangka halte.', NULL, now() - interval '4 days 16 hours');

  INSERT INTO public.reports (tracking_code_hash, title, category, description, kecamatan, kelurahan, address_detail, incident_date, status, created_at, updated_at)
  VALUES (
    'bac073654b3b3e86f766510dc6c3214a63e87f23f2a32d4d31526f98eb638fda',
    'Grill besi penutup selokan patah di Jl. Kimaja',
    'DRAINASE',
    'Besi penutup bak kontrol drainase di pinggir jalan patah pada dua bilah utamanya sehingga menyisakan celah selebar roda sepeda. Berisiko membuat ban terperosok.',
    'Way Halim', 'Way Halim Permai',
    'Sudut perempatan Jl. Kimaja dan Jl. Sultan Agung, dekat tiang rambu belok kiri',
    '2026-12-03', 'DITINJAU', now() - interval '3 days', now() - interval '2 days 19 hours'
  ) RETURNING id INTO v_r6;

  INSERT INTO public.status_history (report_id, from_status, to_status, note, changed_by, changed_at)
  VALUES
    (v_r6, NULL, 'MENUNGGU', 'Laporan diterima oleh sistem dan menunggu peninjauan admin.', NULL, now() - interval '3 days'),
    (v_r6, 'MENUNGGU', 'DITINJAU', 'Patokan titik sudah teridentifikasi dan diteruskan ke daftar prioritas simulasi.', NULL, now() - interval '2 days 19 hours');

  INSERT INTO public.reports (tracking_code_hash, title, category, description, kecamatan, kelurahan, address_detail, incident_date, status, created_at, updated_at)
  VALUES (
    '48e181f9a37e448547cc9350fc83fafb59284e08448f73a9ca6ffc373fffe126',
    'Permukaan aspal bergelombang dan retak buaya di Jl. Hayam Wuruk',
    'JALAN_TROTOAR',
    'Ruas jalan sepanjang kurang lebih 25 meter mengalami keretakan dan bergelombang akibat genangan air serta kendaraan berat yang melintas setiap pagi.',
    'Tanjung Karang Timur', 'Kebon Jeruk',
    'Dekat pintu masuk pasar tradisional Jl. Hayam Wuruk arah menuju Tugu Juang',
    '2026-11-28', 'DIPROSES', now() - interval '7 days', now() - interval '5 days 20 hours'
  ) RETURNING id INTO v_r7;

  INSERT INTO public.status_history (report_id, from_status, to_status, note, changed_by, changed_at)
  VALUES
    (v_r7, NULL, 'MENUNGGU', 'Laporan diterima oleh sistem dan menunggu peninjauan admin.', NULL, now() - interval '7 days'),
    (v_r7, 'MENUNGGU', 'DITINJAU', 'Titik lokasi dikonfirmasi sesuai deskripsi pelapor.', NULL, now() - interval '6 days 20 hours'),
    (v_r7, 'DITINJAU', 'DIPROSES', 'Masuk tahap penanganan simulasi untuk perbaikan tambal sulam permukaan aspal.', NULL, now() - interval '5 days 20 hours');

  INSERT INTO public.reports (tracking_code_hash, title, category, description, kecamatan, kelurahan, address_detail, incident_date, status, created_at, updated_at)
  VALUES (
    '6c4c17452110cb2d3b914ba3d39e05281dd38092229087f02f4db541751e2e4f',
    'Lampu penerangan jalan berkedip di Jl. Cik Ditiro',
    'LAMPU_JALAN',
    'Dua lampu jalan di tikungan menurun berkedip terus-menerus lalu padam selama beberapa menit setiap malam sejak minggu lalu. Mengganggu jarak pandang pengendara.',
    'Kemiling', 'Sumber Rejo',
    'Tikungan dekat gapura perumahan Jl. Cik Ditiro, tiang bernomor ujung 14',
    '2026-11-27', 'DIPROSES', now() - interval '8 days', now() - interval '6 days 16 hours'
  ) RETURNING id INTO v_r8;

  INSERT INTO public.status_history (report_id, from_status, to_status, note, changed_by, changed_at)
  VALUES
    (v_r8, NULL, 'MENUNGGU', 'Laporan diterima oleh sistem dan menunggu peninjauan admin.', NULL, now() - interval '8 days'),
    (v_r8, 'MENUNGGU', 'DITINJAU', 'Keluhan kelistrikan tiang PJU telah dicatat untuk pemeriksaan komponen.', NULL, now() - interval '7 days 17 hours'),
    (v_r8, 'DITINJAU', 'DIPROSES', 'Sedang dalam tahap pengecekan simulasi penggantian modul lampu dan sensor cahaya.', NULL, now() - interval '6 days 16 hours');

  INSERT INTO public.reports (tracking_code_hash, title, category, description, kecamatan, kelurahan, address_detail, incident_date, status, created_at, updated_at)
  VALUES (
    '62d6e39166f30a26ec9cfe8a9adca9cdc0a9b16b879d17e9bf64a01bb2d6022c',
    'Bangku taman kota patah pada bagian sandaran di area Saburai',
    'FASILITAS_UMUM',
    'Dua bangku kayu dan besi di jalur pejalan kaki sisi timur taman mengalami patah pada papan sandaran dengan ujung baut mencuat keluar sehingga rawan menggores pengunjung.',
    'Enggal', 'Enggal',
    'Jalur pedestrian sisi timur area taman sekitar Lapangan Saburai',
    '2026-11-29', 'DIPROSES', now() - interval '6 days', now() - interval '5 days'
  ) RETURNING id INTO v_r9;

  INSERT INTO public.status_history (report_id, from_status, to_status, note, changed_by, changed_at)
  VALUES
    (v_r9, NULL, 'MENUNGGU', 'Laporan diterima oleh sistem dan menunggu peninjauan admin.', NULL, now() - interval '6 days'),
    (v_r9, 'MENUNGGU', 'DITINJAU', 'Laporan telah diverifikasi dan dicatat sebagai kebutuhan perbaikan fasilitas taman.', NULL, now() - interval '5 days 19 hours'),
    (v_r9, 'DITINJAU', 'DIPROSES', 'Penanganan simulasi dijadwalkan untuk pelepasan baut tajam dan penggantian papan.', NULL, now() - interval '5 days');

  INSERT INTO public.reports (tracking_code_hash, title, category, description, kecamatan, kelurahan, address_detail, incident_date, status, created_at, updated_at)
  VALUES (
    'b08ec14d9e8e1177173a7a1158437243f6da064ca2d21281f43f30769db317ac',
    'Lampu jalan mati di persimpangan Jl. Untung Suropati',
    'LAMPU_JALAN',
    'Lampu jalan di sudut pertigaan dekat sekolah padam sejak sepekan terakhir. Warga sekitar memasang lampu sementara dari teras agar area persimpangan tetap terlihat.',
    'Labuhan Ratu', 'Labuhan Ratu',
    'Pertigaan Jl. Untung Suropati dan akses menuju sekolah dasar setempat',
    '2026-11-20', 'SELESAI', now() - interval '12 days', now() - interval '9 days'
  ) RETURNING id INTO v_r10;

  INSERT INTO public.status_history (report_id, from_status, to_status, note, changed_by, changed_at)
  VALUES
    (v_r10, NULL, 'MENUNGGU', 'Laporan diterima oleh sistem dan menunggu peninjauan admin.', NULL, now() - interval '12 days'),
    (v_r10, 'MENUNGGU', 'DITINJAU', 'Lokasi lampu jalan telah dipetakan berdasarkan patokan pelapor.', NULL, now() - interval '11 days 20 hours'),
    (v_r10, 'DITINJAU', 'DIPROSES', 'Masuk tahap penanganan simulasi pemeriksaan kabel sambungan pada tiang.', NULL, now() - interval '11 days 4 hours'),
    (v_r10, 'DIPROSES', 'SELESAI', 'Catatan hasil simulasi: konektor dan lampu LED PJU telah diganti serta menyala normal kembali.', NULL, now() - interval '9 days');

  INSERT INTO public.reports (tracking_code_hash, title, category, description, kecamatan, kelurahan, address_detail, incident_date, status, created_at, updated_at)
  VALUES (
    'f6b9815bf31f7b88f1502f6ae4e002c3066627a54582bf6160b940160418e35f',
    'Pendangkalan drainase menyebabkan genangan di Jl. Yos Sudarso',
    'DRAINASE',
    'Saluran tepi jalan dipenuhi endapan pasir dan lumpur hingga hampir rata dengan bibir trotoar. Setiap pasang atau hujan lebat, air meluap ke jalur lambat.',
    'Panjang', 'Panjang Selatan',
    'Jalur lambat sisi barat Jl. Yos Sudarso sekitar 100 meter sebelum terminal peti kemas',
    '2026-11-18', 'SELESAI', now() - interval '14 days', now() - interval '10 days'
  ) RETURNING id INTO v_r11;

  INSERT INTO public.status_history (report_id, from_status, to_status, note, changed_by, changed_at)
  VALUES
    (v_r11, NULL, 'MENUNGGU', 'Laporan diterima oleh sistem dan menunggu peninjauan admin.', NULL, now() - interval '14 days'),
    (v_r11, 'MENUNGGU', 'DITINJAU', 'Laporan dinilai lengkap dan masuk peninjauan penanganan drainase.', NULL, now() - interval '13 days 18 hours'),
    (v_r11, 'DITINJAU', 'DIPROSES', 'Masuk tahap pengerukan sedimen saluran sepanjang segmen jalan yang dilaporkan.', NULL, now() - interval '12 days 18 hours'),
    (v_r11, 'DIPROSES', 'SELESAI', 'Catatan hasil simulasi: pengerukan lumpur pada 40 meter saluran selesai dan aliran air kembali lancar.', NULL, now() - interval '10 days');

  INSERT INTO public.reports (tracking_code_hash, title, category, description, kecamatan, kelurahan, address_detail, incident_date, status, created_at, updated_at)
  VALUES (
    '9afccb678e2c7aebc35e086be1a8b6832f7393a08b995e4f02db75911d2598b4',
    'Permintaan pemasangan rambu larangan parkir di halaman ruko pribadi',
    'FASILITAS_UMUM',
    'Memohon pemasangan rambu larangan parkir permanen di area pelataran parkir milik ruko pribadi karena kendaraan pengunjung toko sebelah sering parkir di depan pintu toko.',
    'Tanjung Karang Barat', 'Gedong Air',
    'Pelataran parkir ruko nomor 12 di dalam kompleks pertokoan pribadi Jl. Imam Bonjol',
    '2026-12-02', 'DITOLAK', now() - interval '4 days', now() - interval '3 days 12 hours'
  ) RETURNING id INTO v_r12;

  INSERT INTO public.status_history (report_id, from_status, to_status, note, changed_by, changed_at)
  VALUES
    (v_r12, NULL, 'MENUNGGU', 'Laporan diterima oleh sistem dan menunggu peninjauan admin.', NULL, now() - interval '4 days'),
    (v_r12, 'MENUNGGU', 'DITINJAU', 'Memeriksa batas lokasi yang diajukan apakah termasuk ruang milik jalan atau lahan pribadi.', NULL, now() - interval '3 days 21 hours'),
    (v_r12, 'DITINJAU', 'DITOLAK', 'Area yang dilaporkan merupakan pelataran lahan ruko pribadi dan bukan fasilitas umum atau ruang milik jalan.', NULL, now() - interval '3 days 12 hours');
END $$;
