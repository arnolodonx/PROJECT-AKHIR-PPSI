import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { ReportCategory } from "../constants";
import { canTransition, isTerminalStatus, validateStatusNote, type ReportStatus } from "../status";
import type { PublicTrackedReport, ReportRow, StatusHistoryRow } from "../supabase/types";
import { generateTrackingCode, hashTrackingCode } from "../tracking-code-server";
import { signLocalPhotoQuery } from "./auth";
import { getLocalDataDir, getLocalSigningSecret } from "./config";

interface LocalDbSchema {
  reports: ReportRow[];
  statusHistory: StatusHistoryRow[];
}

const DEMO_SEED_ITEMS: Array<{
  title: string;
  category: ReportCategory;
  description: string;
  kecamatan: string;
  kelurahan: string | null;
  addressDetail: string;
  incidentDate: string;
  status: ReportStatus;
  daysAgo: number;
  history: Array<{
    fromStatus: ReportStatus | null;
    toStatus: ReportStatus;
    note: string;
    hoursAfterCreate: number;
    byAdmin: boolean;
  }>;
}> = [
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

function getDbFilePath(): string {
  return path.join(getLocalDataDir(), "db.json");
}

export function getPhotosDirPath(): string {
  const dir = path.join(getLocalDataDir(), "photos");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function writeDb(db: LocalDbSchema): void {
  const dbPath = getDbFilePath();
  const tempPath = `${dbPath}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tempPath, dbPath);
}

function readOrInitDb(): LocalDbSchema {
  const dbPath = getDbFilePath();
  if (fs.existsSync(dbPath)) {
    const raw = fs.readFileSync(dbPath, "utf8");
    return JSON.parse(raw) as LocalDbSchema;
  }

  const now = Date.now();
  const reports: ReportRow[] = [];
  const statusHistory: StatusHistoryRow[] = [];
  const demoCodes: Array<{
    code: string;
    status: ReportStatus;
    category: ReportCategory;
    kecamatan: string;
    title: string;
  }> = [];

  const demoAdminId = "00000000-0000-4000-8000-000000000001";

  for (const item of DEMO_SEED_ITEMS) {
    const reportId = crypto.randomUUID();
    const code = generateTrackingCode();
    const hash = hashTrackingCode(code);
    const createdAt = new Date(now - item.daysAgo * 24 * 60 * 60 * 1000);
    const lastStep = item.history[item.history.length - 1];
    const updatedAt = new Date(
      createdAt.getTime() + (lastStep?.hoursAfterCreate ?? 0) * 60 * 60 * 1000
    );

    reports.push({
      id: reportId,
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
    });

    for (const step of item.history) {
      statusHistory.push({
        id: crypto.randomUUID(),
        report_id: reportId,
        from_status: step.fromStatus,
        to_status: step.toStatus,
        note: step.note,
        changed_by: step.byAdmin ? demoAdminId : null,
        changed_at: new Date(
          createdAt.getTime() + step.hoursAfterCreate * 60 * 60 * 1000
        ).toISOString(),
      });
    }

    demoCodes.push({
      code,
      status: item.status,
      category: item.category,
      kecamatan: item.kecamatan,
      title: item.title,
    });
  }

  const initialDb: LocalDbSchema = { reports, statusHistory };
  writeDb(initialDb);

  // Tulis docs/DEMO_CODES.md agar pengguna dapat mencoba pelacakan data demo langsung
  const demoDocPath = path.resolve(process.cwd(), "docs", "DEMO_CODES.md");
  const lines = [
    "# Kode Pelacakan Demo LaporKota (Mode Pembelajaran Lokal)",
    "",
    "> File ini masuk `.gitignore` dan digenerate otomatis untuk mencoba pelacakan data demo.",
    "",
    "| Kode Pelacakan | Status | Kategori | Kecamatan | Judul |",
    "| :--- | :--- | :--- | :--- | :--- |",
    ...demoCodes.map(
      (c) => `| \`${c.code}\` | ${c.status} | ${c.category} | ${c.kecamatan} | ${c.title} |`
    ),
    "",
  ];
  fs.mkdirSync(path.dirname(demoDocPath), { recursive: true });
  fs.writeFileSync(demoDocPath, lines.join("\n"), "utf8");

  return initialDb;
}

export function createSignedLocalPhotoUrl(photoPath: string | null): string | null {
  if (!photoPath) return null;
  const expiresAtSec = Math.floor(Date.now() / 1000) + 600; // 10 menit
  const sig = signLocalPhotoQuery(photoPath, expiresAtSec, getLocalSigningSecret());
  return `/api/local-photo?path=${encodeURIComponent(photoPath)}&exp=${expiresAtSec}&sig=${sig}`;
}

export function saveLocalPhoto(buffer: Buffer): string {
  const filename = `${crypto.randomUUID()}.webp`;
  const target = path.join(getPhotosDirPath(), filename);
  fs.writeFileSync(target, buffer);
  return filename;
}

export function removeLocalPhotoSilently(photoPath: string | null): void {
  if (!photoPath) return;
  try {
    const target = path.join(getPhotosDirPath(), path.basename(photoPath));
    if (fs.existsSync(target)) {
      fs.unlinkSync(target);
    }
  } catch {
    // Abaikan error penghapusan
  }
}

export function createReportLocal(input: {
  trackingCodeHash: string;
  title: string;
  category: ReportCategory;
  description: string;
  kecamatan: string;
  kelurahan: string | null;
  addressDetail: string;
  incidentDate: string | null;
  photoPath: string | null;
}): ReportRow {
  const db = readOrInitDb();
  const nowIso = new Date().toISOString();

  const newReport: ReportRow = {
    id: crypto.randomUUID(),
    tracking_code_hash: input.trackingCodeHash,
    title: input.title.trim(),
    category: input.category,
    description: input.description.trim(),
    kecamatan: input.kecamatan.trim(),
    kelurahan: input.kelurahan?.trim() ? input.kelurahan.trim() : null,
    address_detail: input.addressDetail.trim(),
    incident_date: input.incidentDate || null,
    photo_path: input.photoPath || null,
    status: "MENUNGGU",
    created_at: nowIso,
    updated_at: nowIso,
  };

  db.reports.push(newReport);
  db.statusHistory.push({
    id: crypto.randomUUID(),
    report_id: newReport.id,
    from_status: null,
    to_status: "MENUNGGU",
    note: "Laporan diterima oleh sistem dan menunggu peninjauan admin.",
    changed_by: null,
    changed_at: nowIso,
  });

  writeDb(db);
  return newReport;
}

export function trackReportByHashLocal(codeHash: string): PublicTrackedReport | null {
  const db = readOrInitDb();
  const report = db.reports.find((r) => r.tracking_code_hash === codeHash);
  if (!report) return null;

  const history = db.statusHistory
    .filter((h) => h.report_id === report.id)
    .sort((a, b) => a.changed_at.localeCompare(b.changed_at))
    .map((h) => ({
      id: h.id,
      toStatus: h.to_status,
      note: h.note,
      changedAt: h.changed_at,
    }));

  return {
    title: report.title,
    category: report.category,
    description: report.description,
    kecamatan: report.kecamatan,
    kelurahan: report.kelurahan,
    addressDetail: report.address_detail,
    incidentDate: report.incident_date,
    status: report.status,
    photoUrl: createSignedLocalPhotoUrl(report.photo_path),
    createdAt: report.created_at,
    updatedAt: report.updated_at,
    history,
  };
}

export function listAdminReportsLocal(filters: {
  status: ReportStatus | "ALL";
  category: ReportCategory | "ALL";
  q: string;
  page: number;
  pageSize: number;
}) {
  const db = readOrInitDb();
  let filtered = [...db.reports];

  if (filters.status !== "ALL") {
    filtered = filtered.filter((r) => r.status === filters.status);
  }
  if (filters.category !== "ALL") {
    filtered = filtered.filter((r) => r.category === filters.category);
  }
  if (filters.q) {
    const query = filters.q.toLowerCase();
    filtered = filtered.filter((r) => r.title.toLowerCase().includes(query));
  }

  filtered.sort((a, b) => b.created_at.localeCompare(a.created_at));

  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / filters.pageSize));
  const safePage = Math.min(filters.page, totalPages);
  const start = (safePage - 1) * filters.pageSize;
  const slice = filtered.slice(start, start + filters.pageSize);

  return {
    items: slice.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      kecamatan: r.kecamatan,
      status: r.status,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    })),
    totalCount,
    page: safePage,
    totalPages,
  };
}

export function getAdminReportDetailLocal(id: string) {
  const db = readOrInitDb();
  const report = db.reports.find((r) => r.id === id);
  if (!report) return null;

  const history = db.statusHistory
    .filter((h) => h.report_id === report.id)
    .sort((a, b) => a.changed_at.localeCompare(b.changed_at))
    .map((h) => ({
      id: h.id,
      toStatus: h.to_status,
      note: h.note,
      changedAt: h.changed_at,
    }));

  return {
    id: report.id,
    title: report.title,
    category: report.category,
    description: report.description,
    kecamatan: report.kecamatan,
    kelurahan: report.kelurahan,
    addressDetail: report.address_detail,
    incidentDate: report.incident_date,
    status: report.status,
    photoUrl: createSignedLocalPhotoUrl(report.photo_path),
    createdAt: report.created_at,
    updatedAt: report.updated_at,
    history,
  };
}

export function changeReportStatusLocal(input: {
  reportId: string;
  newStatus: ReportStatus;
  note: string;
  adminId: string;
}): { ok: true; report: ReportRow } | { ok: false; error: string } {
  const db = readOrInitDb();
  const index = db.reports.findIndex((r) => r.id === input.reportId);
  if (index < 0) {
    return { ok: false, error: "Laporan tidak ditemukan." };
  }

  const current = db.reports[index]!;
  if (isTerminalStatus(current.status)) {
    return { ok: false, error: "Status terminal tidak dapat diubah kembali." };
  }

  if (!canTransition(current.status, input.newStatus)) {
    return { ok: false, error: "Perubahan status tidak diizinkan dari status laporan saat ini." };
  }

  const noteCheck = validateStatusNote(input.newStatus, input.note);
  if (!noteCheck.valid) {
    return { ok: false, error: noteCheck.error ?? "Catatan tidak valid." };
  }

  const nowIso = new Date().toISOString();
  const updated: ReportRow = {
    ...current,
    status: input.newStatus,
    updated_at: nowIso,
  };

  db.reports[index] = updated;
  db.statusHistory.push({
    id: crypto.randomUUID(),
    report_id: updated.id,
    from_status: current.status,
    to_status: input.newStatus,
    note: input.note.trim(),
    changed_by: input.adminId,
    changed_at: nowIso,
  });

  writeDb(db);
  return { ok: true, report: updated };
}
