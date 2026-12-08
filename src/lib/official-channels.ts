export interface OfficialChannel {
  name: string;
  description: string;
  url: string;
}

/**
 * Kanal pengaduan resmi pemerintah daerah untuk rujukan warga.
 * LaporKota adalah prototipe akademik dan tidak meneruskan laporan ke kanal ini.
 */
export const OFFICIAL_CHANNELS: readonly OfficialChannel[] = [
  {
    name: "Lampung-In (Dinas BMBK Provinsi Lampung)",
    description: "Kanal resmi pelaporan jalan dan jembatan provinsi di Lampung.",
    url: "https://dinasbmbk.lampungprov.go.id/",
  },
  {
    name: "SP4N-LAPOR! Lampung",
    description: "Layanan aspirasi dan pengaduan resmi instansi pemerintah daerah.",
    url: "https://lampung.lapor.go.id/",
  },
] as const;
