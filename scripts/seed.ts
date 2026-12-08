import crypto from "crypto";
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import { loadEnvFile, requireEnv } from "./env";

const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

type Category = "JALAN_TROTOAR" | "LAMPU_JALAN" | "DRAINASE" | "FASILITAS_UMUM";
type Status = "MENUNGGU" | "DITINJAU" | "DIPROSES" | "SELESAI" | "DITOLAK";

interface DemoHistoryStep {
  fromStatus: Status | null;
  toStatus: Status;
  note: string;
  hoursAfterCreate: number;
  byAdmin: boolean;
}

interface DemoReportSeed {
  title: string;
  category: Category;
  description: string;
  kecamatan: string;
  kelurahan: string | null;
  addressDetail: string;
  incidentDate: string;
  status: Status;
  daysAgo: number;
  history: DemoHistoryStep[];
}

function generateTrackingCode(): string {
  const bytes = crypto.randomBytes(12);
  let chars = "";
  for (let i = 0; i < 12; i += 1) {
    const byte = bytes[i] ?? 0;
    chars += CROCKFORD_ALPHABET[byte % 32];
  }
  return `LK-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

function hashTrackingCode(code: string): string {
  const normalized = code.toUpperCase().replace(/[^0-9A-Z]/g, "");
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

const DEMO_REPORTS: DemoReportSeed[] = [
  {
    title: "Aspal berlubang cukup dalam di Jl. Z.A. Pagar Alam",
    category: "JALAN_TROTOAR",
    description:
      "Terdapat lubang jalan berdiameter sekitar 70 cm dengan kedalaman 15 cm di lajur kiri arah menuju Bundaran Hajimena. Pengendara motor sering mengerem mendadak terutama saat malam dan hujan.",
    kecamatan: "Rajabasa",
    kelurahan: "Rajabasa",
    addressDetail:
      "Depan minimarket dekat jembatan penyeberangan Jl. Z.A. Pagar Alam, sisi arah utara",
    incidentDate: "2026-12-06",
    status: "MENUNGGU",
    daysAgo: 1,
    history: [
      {
        fromStatus: null,
        toStatus: "MENUNGGU",
        note: "Laporan diterima oleh sistem dan menunggu peninjauan admin.",
        hoursAfterCreate: 0,
        byAdmin: false,
      },
    ],
  },
  {
    title: "Tiga lampu PJU padam total di Jl. Ryacudu",
    category: "LAMPU_JALAN",
    description:
      "Tiga titik lampu penerangan jalan umum padam sejak empat hari terakhir di ruas setelah perempatan. Kondisi jalan menjadi gelap pada malam hari padahal arus kendaraan cukup padat.",
    kecamatan: "Sukarame",
    kelurahan: "Korpri Jaya",
    addressDetail: "Sepanjang 150 meter setelah simpang Jl. Ryacudu arah menuju gerbang tol",
    incidentDate: "2026-12-04",
    status: "MENUNGGU",
    daysAgo: 2,
    history: [
      {
        fromStatus: null,
        toStatus: "MENUNGGU",
        note: "Laporan diterima oleh sistem dan menunggu peninjauan admin.",
        hoursAfterCreate: 0,
        byAdmin: false,
      },
    ],
  },
  {
    title: "Saluran air tersumbat sedimen dan sampah di Jl. Ikan Tenggiri",
    category: "DRAINASE",
    description:
      "Drainase di tepi jalan penuh lumpur dan plastik sehingga air meluap ke badan jalan setiap hujan deras lebih dari setengah jam. Bau kurang sedap juga muncul saat siang hari.",
    kecamatan: "Teluk Betung Selatan",
    kelurahan: "Pesawahan",
    addressDetail: "Sisi selatan Jl. Ikan Tenggiri depan deretan ruko percetakan",
    incidentDate: "2026-12-05",
    status: "MENUNGGU",
    daysAgo: 2,
    history: [
      {
        fromStatus: null,
        toStatus: "MENUNGGU",
        note: "Laporan diterima oleh sistem dan menunggu peninjauan admin.",
        hoursAfterCreate: 0,
        byAdmin: false,
      },
    ],
  },
  {
    title: "Paving trotoar amblas di depan pertokoan Jl. Teuku Umar",
    category: "JALAN_TROTOAR",
    description:
      "Sebagian blok paving trotoar amblas sekitar 10 cm di atas saluran utilitas sepanjang 4 meter. Pejalan kaki terpaksa turun ke bahu jalan karena permukaan tidak rata dan licin.",
    kecamatan: "Kedaton",
    kelurahan: "Sidodadi",
    addressDetail: "Trotoar sisi timur Jl. Teuku Umar sekitar 50 meter sebelum simpang lampu merah",
    incidentDate: "2026-12-02",
    status: "DITINJAU",
    daysAgo: 4,
    history: [
      {
        fromStatus: null,
        toStatus: "MENUNGGU",
        note: "Laporan diterima oleh sistem dan menunggu peninjauan admin.",
        hoursAfterCreate: 0,
        byAdmin: false,
      },
      {
        fromStatus: "MENUNGGU",
        toStatus: "DITINJAU",
        note: "Informasi lokasi dan ukuran kerusakan cukup jelas. Sedang diverifikasi dengan data segmen jalan.",
        hoursAfterCreate: 6,
        byAdmin: true,
      },
    ],
  },
  {
    title: "Atap halte bus berlubang dan berkarat di Jl. Radin Intan",
    category: "FASILITAS_UMUM",
    description:
      "Lembaran seng atap halte terlepas sebagian di sisi kanan sehingga penumpang kehujanan saat menunggu angkutan. Beberapa baut rangka juga tampak longgar.",
    kecamatan: "Tanjung Karang Pusat",
    kelurahan: "Pelita",
    addressDetail: "Halte sisi barat Jl. Radin Intan seberang gedung perkantoran lama",
    incidentDate: "2026-12-01",
    status: "DITINJAU",
    daysAgo: 5,
    history: [
      {
        fromStatus: null,
        toStatus: "MENUNGGU",
        note: "Laporan diterima oleh sistem dan menunggu peninjauan admin.",
        hoursAfterCreate: 0,
        byAdmin: false,
      },
      {
        fromStatus: "MENUNGGU",
        toStatus: "DITINJAU",
        note: "Laporan masuk antrean peninjauan untuk pencatatan kondisi rangka halte.",
        hoursAfterCreate: 8,
        byAdmin: true,
      },
    ],
  },
  {
    title: "Grill besi penutup selokan patah di Jl. Kimaja",
    category: "DRAINASE",
    description:
      "Besi penutup bak kontrol drainase di pinggir jalan patah pada dua bilah utamanya sehingga menyisakan celah selebar roda sepeda. Berisiko membuat ban terperosok.",
    kecamatan: "Way Halim",
    kelurahan: "Way Halim Permai",
    addressDetail: "Sudut perempatan Jl. Kimaja dan Jl. Sultan Agung, dekat tiang rambu belok kiri",
    incidentDate: "2026-12-03",
    status: "DITINJAU",
    daysAgo: 3,
    history: [
      {
        fromStatus: null,
        toStatus: "MENUNGGU",
        note: "Laporan diterima oleh sistem dan menunggu peninjauan admin.",
        hoursAfterCreate: 0,
        byAdmin: false,
      },
      {
        fromStatus: "MENUNGGU",
        toStatus: "DITINJAU",
        note: "Patokan titik sudah teridentifikasi dan diteruskan ke daftar prioritas simulasi.",
        hoursAfterCreate: 5,
        byAdmin: true,
      },
    ],
  },
  {
    title: "Permukaan aspal bergelombang dan retak buaya di Jl. Hayam Wuruk",
    category: "JALAN_TROTOAR",
    description:
      "Ruas jalan sepanjang kurang lebih 25 meter mengalami keretakan dan bergelombang akibat genangan air serta kendaraan berat yang melintas setiap pagi.",
    kecamatan: "Tanjung Karang Timur",
    kelurahan: "Kebon Jeruk",
    addressDetail: "Dekat pintu masuk pasar tradisional Jl. Hayam Wuruk arah menuju Tugu Juang",
    incidentDate: "2026-11-28",
    status: "DIPROSES",
    daysAgo: 7,
    history: [
      {
        fromStatus: null,
        toStatus: "MENUNGGU",
        note: "Laporan diterima oleh sistem dan menunggu peninjauan admin.",
        hoursAfterCreate: 0,
        byAdmin: false,
      },
      {
        fromStatus: "MENUNGGU",
        toStatus: "DITINJAU",
        note: "Titik lokasi dikonfirmasi sesuai deskripsi pelapor.",
        hoursAfterCreate: 4,
        byAdmin: true,
      },
      {
        fromStatus: "DITINJAU",
        toStatus: "DIPROSES",
        note: "Masuk tahap penanganan simulasi untuk perbaikan tambal sulam permukaan aspal.",
        hoursAfterCreate: 28,
        byAdmin: true,
      },
    ],
  },
  {
    title: "Lampu penerangan jalan berkedip di Jl. Cik Ditiro",
    category: "LAMPU_JALAN",
    description:
      "Dua lampu jalan di tikungan menurun berkedip terus-menerus lalu padam selama beberapa menit setiap malam sejak minggu lalu. Mengganggu jarak pandang pengendara.",
    kecamatan: "Kemiling",
    kelurahan: "Sumber Rejo",
    addressDetail: "Tikungan dekat gapura perumahan Jl. Cik Ditiro, tiang bernomor ujung 14",
    incidentDate: "2026-11-27",
    status: "DIPROSES",
    daysAgo: 8,
    history: [
      {
        fromStatus: null,
        toStatus: "MENUNGGU",
        note: "Laporan diterima oleh sistem dan menunggu peninjauan admin.",
        hoursAfterCreate: 0,
        byAdmin: false,
      },
      {
        fromStatus: "MENUNGGU",
        toStatus: "DITINJAU",
        note: "Keluhan kelistrikan tiang PJU telah dicatat untuk pemeriksaan komponen.",
        hoursAfterCreate: 7,
        byAdmin: true,
      },
      {
        fromStatus: "DITINJAU",
        toStatus: "DIPROSES",
        note: "Sedang dalam tahap pengecekan simulasi penggantian modul lampu dan sensor cahaya.",
        hoursAfterCreate: 32,
        byAdmin: true,
      },
    ],
  },
  {
    title: "Bangku taman kota patah pada bagian sandaran di area Saburai",
    category: "FASILITAS_UMUM",
    description:
      "Dua bangku kayu dan besi di jalur pejalan kaki sisi timur taman mengalami patah pada papan sandaran dengan ujung baut mencuat keluar sehingga rawan menggores pengunjung.",
    kecamatan: "Enggal",
    kelurahan: "Enggal",
    addressDetail: "Jalur pedestrian sisi timur area taman sekitar Lapangan Saburai",
    incidentDate: "2026-11-29",
    status: "DIPROSES",
    daysAgo: 6,
    history: [
      {
        fromStatus: null,
        toStatus: "MENUNGGU",
        note: "Laporan diterima oleh sistem dan menunggu peninjauan admin.",
        hoursAfterCreate: 0,
        byAdmin: false,
      },
      {
        fromStatus: "MENUNGGU",
        toStatus: "DITINJAU",
        note: "Laporan telah diverifikasi dan dicatat sebagai kebutuhan perbaikan fasilitas taman.",
        hoursAfterCreate: 5,
        byAdmin: true,
      },
      {
        fromStatus: "DITINJAU",
        toStatus: "DIPROSES",
        note: "Penanganan simulasi dijadwalkan untuk pelepasan baut tajam dan penggantian papan.",
        hoursAfterCreate: 24,
        byAdmin: true,
      },
    ],
  },
  {
    title: "Lampu jalan mati di persimpangan Jl. Untung Suropati",
    category: "LAMPU_JALAN",
    description:
      "Lampu jalan di sudut pertigaan dekat sekolah padam sejak sepekan terakhir. Warga sekitar memasang lampu sementara dari teras agar area persimpangan tetap terlihat.",
    kecamatan: "Labuhan Ratu",
    kelurahan: "Labuhan Ratu",
    addressDetail: "Pertigaan Jl. Untung Suropati dan akses menuju sekolah dasar setempat",
    incidentDate: "2026-11-20",
    status: "SELESAI",
    daysAgo: 12,
    history: [
      {
        fromStatus: null,
        toStatus: "MENUNGGU",
        note: "Laporan diterima oleh sistem dan menunggu peninjauan admin.",
        hoursAfterCreate: 0,
        byAdmin: false,
      },
      {
        fromStatus: "MENUNGGU",
        toStatus: "DITINJAU",
        note: "Lokasi lampu jalan telah dipetakan berdasarkan patokan pelapor.",
        hoursAfterCreate: 4,
        byAdmin: true,
      },
      {
        fromStatus: "DITINJAU",
        toStatus: "DIPROSES",
        note: "Masuk tahap penanganan simulasi pemeriksaan kabel sambungan pada tiang.",
        hoursAfterCreate: 20,
        byAdmin: true,
      },
      {
        fromStatus: "DIPROSES",
        toStatus: "SELESAI",
        note: "Catatan hasil simulasi: konektor dan lampu LED PJU telah diganti serta menyala normal kembali.",
        hoursAfterCreate: 72,
        byAdmin: true,
      },
    ],
  },
  {
    title: "Pendangkalan drainase menyebabkan genangan di Jl. Yos Sudarso",
    category: "DRAINASE",
    description:
      "Saluran tepi jalan dipenuhi endapan pasir dan lumpur hingga hampir rata dengan bibir trotoar. Setiap pasang atau hujan lebat, air meluap ke jalur lambat.",
    kecamatan: "Panjang",
    kelurahan: "Panjang Selatan",
    addressDetail:
      "Jalur lambat sisi barat Jl. Yos Sudarso sekitar 100 meter sebelum terminal peti kemas",
    incidentDate: "2026-11-18",
    status: "SELESAI",
    daysAgo: 14,
    history: [
      {
        fromStatus: null,
        toStatus: "MENUNGGU",
        note: "Laporan diterima oleh sistem dan menunggu peninjauan admin.",
        hoursAfterCreate: 0,
        byAdmin: false,
      },
      {
        fromStatus: "MENUNGGU",
        toStatus: "DITINJAU",
        note: "Laporan dinilai lengkap dan masuk peninjauan penanganan drainase.",
        hoursAfterCreate: 6,
        byAdmin: true,
      },
      {
        fromStatus: "DITINJAU",
        toStatus: "DIPROSES",
        note: "Masuk tahap pengerukan sedimen saluran sepanjang segmen jalan yang dilaporkan.",
        hoursAfterCreate: 30,
        byAdmin: true,
      },
      {
        fromStatus: "DIPROSES",
        toStatus: "SELESAI",
        note: "Catatan hasil simulasi: pengerukan lumpur pada 40 meter saluran selesai dan aliran air kembali lancar.",
        hoursAfterCreate: 96,
        byAdmin: true,
      },
    ],
  },
  {
    title: "Permintaan pemasangan rambu larangan parkir di halaman ruko pribadi",
    category: "FASILITAS_UMUM",
    description:
      "Memohon pemasangan rambu larangan parkir permanen di area pelataran parkir milik ruko pribadi karena kendaraan pengunjung toko sebelah sering parkir di depan pintu toko.",
    kecamatan: "Tanjung Karang Barat",
    kelurahan: "Gedong Air",
    addressDetail:
      "Pelataran parkir ruko nomor 12 di dalam kompleks pertokoan pribadi Jl. Imam Bonjol",
    incidentDate: "2026-12-02",
    status: "DITOLAK",
    daysAgo: 4,
    history: [
      {
        fromStatus: null,
        toStatus: "MENUNGGU",
        note: "Laporan diterima oleh sistem dan menunggu peninjauan admin.",
        hoursAfterCreate: 0,
        byAdmin: false,
      },
      {
        fromStatus: "MENUNGGU",
        toStatus: "DITINJAU",
        note: "Memeriksa batas lokasi yang diajukan apakah termasuk ruang milik jalan atau lahan pribadi.",
        hoursAfterCreate: 3,
        byAdmin: true,
      },
      {
        fromStatus: "DITINJAU",
        toStatus: "DITOLAK",
        note: "Area yang dilaporkan merupakan pelataran lahan ruko pribadi dan bukan fasilitas umum atau ruang milik jalan.",
        hoursAfterCreate: 12,
        byAdmin: true,
      },
    ],
  },
];

async function main() {
  loadEnvFile(".env.local");

  const supabaseUrl = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  const serviceRoleKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Lookup optional admin ID for realistic changed_by entries
  const { data: admins } = await supabase
    .from("admins")
    .select("user_id")
    .eq("role", "admin")
    .limit(1);
  const adminId = admins?.[0]?.user_id ?? null;

  const now = Date.now();
  const generatedCodes: Array<{
    code: string;
    title: string;
    category: Category;
    kecamatan: string;
    status: Status;
  }> = [];

  for (const item of DEMO_REPORTS) {
    const code = generateTrackingCode();
    const hash = hashTrackingCode(code);
    const createdAt = new Date(now - item.daysAgo * 24 * 60 * 60 * 1000);
    const lastStep = item.history[item.history.length - 1];
    const updatedAt = new Date(
      createdAt.getTime() + (lastStep?.hoursAfterCreate ?? 0) * 60 * 60 * 1000
    );

    const { data: insertedReport, error: insertError } = await supabase
      .from("reports")
      .insert({
        tracking_code_hash: hash,
        title: item.title,
        category: item.category,
        description: item.description,
        kecamatan: item.kecamatan,
        kelurahan: item.kelurahan,
        address_detail: item.addressDetail,
        incident_date: item.incidentDate,
        photo_path: null,
        status: item.status,
        created_at: createdAt.toISOString(),
        updated_at: updatedAt.toISOString(),
      })
      .select("id")
      .single();

    if (insertError || !insertedReport) {
      throw new Error(`Gagal menyisipkan laporan demo "${item.title}": ${insertError?.message}`);
    }

    const historyRows = item.history.map((step) => ({
      report_id: insertedReport.id,
      from_status: step.fromStatus,
      to_status: step.toStatus,
      note: step.note,
      changed_by: step.byAdmin ? adminId : null,
      changed_at: new Date(
        createdAt.getTime() + step.hoursAfterCreate * 60 * 60 * 1000
      ).toISOString(),
    }));

    const { error: historyError } = await supabase.from("status_history").insert(historyRows);
    if (historyError) {
      throw new Error(
        `Gagal menyisipkan riwayat status untuk "${item.title}": ${historyError.message}`
      );
    }

    generatedCodes.push({
      code,
      title: item.title,
      category: item.category,
      kecamatan: item.kecamatan,
      status: item.status,
    });
  }

  const lines = [
    "# Kode Pelacakan Demo LaporKota",
    "",
    "> **Perhatian:** File ini digenerate oleh `npm run seed` untuk keperluan demo lokal/pengujian dan masuk `.gitignore`. Jangan commit file ini.",
    "",
    "| Kode Pelacakan | Status | Kategori | Kecamatan | Judul |",
    "| :--- | :--- | :--- | :--- | :--- |",
    ...generatedCodes.map(
      (row) =>
        `| \`${row.code}\` | ${row.status} | ${row.category} | ${row.kecamatan} | ${row.title} |`
    ),
    "",
  ];

  const outputPath = path.resolve(process.cwd(), "docs", "DEMO_CODES.md");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, lines.join("\n"), "utf8");

  console.log(`Berhasil menyemai ${generatedCodes.length} laporan demo.`);
  console.log(`Kode pelacakan demo ditulis ke ${outputPath}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
