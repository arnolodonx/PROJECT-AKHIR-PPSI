export const REPORT_CATEGORIES = [
  "JALAN_TROTOAR",
  "LAMPU_JALAN",
  "DRAINASE",
  "FASILITAS_UMUM",
] as const;

export type ReportCategory = (typeof REPORT_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ReportCategory, string> = {
  JALAN_TROTOAR: "Jalan dan trotoar",
  LAMPU_JALAN: "Lampu jalan",
  DRAINASE: "Drainase",
  FASILITAS_UMUM: "Fasilitas umum lain",
};

export const CATEGORY_EXAMPLES: Record<ReportCategory, string> = {
  JALAN_TROTOAR: "Lubang di jalan, aspal retak, trotoar amblas",
  LAMPU_JALAN: "Lampu PJU padam, lampu berkedip, tiang miring",
  DRAINASE: "Selokan tersumbat sampah, grill patah, genangan air",
  FASILITAS_UMUM: "Halte rusak, bangku taman patah, papan rambu roboh",
};

export const BANDAR_LAMPUNG_KECAMATAN = [
  "Bumi Waras",
  "Enggal",
  "Kedamaian",
  "Kedaton",
  "Kemiling",
  "Labuhan Ratu",
  "Langkapura",
  "Panjang",
  "Rajabasa",
  "Sukabumi",
  "Sukarame",
  "Tanjung Karang Barat",
  "Tanjung Karang Pusat",
  "Tanjung Karang Timur",
  "Tanjung Senang",
  "Teluk Betung Barat",
  "Teluk Betung Selatan",
  "Teluk Betung Timur",
  "Teluk Betung Utara",
  "Way Halim",
] as const;

export type Kecamatan = (typeof BANDAR_LAMPUNG_KECAMATAN)[number];
