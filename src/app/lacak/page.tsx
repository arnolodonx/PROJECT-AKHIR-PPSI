import type { Metadata } from "next";
import { trackReportAction } from "@/app/actions/reports";
import { TrackReportView } from "@/components/lacak/TrackReportView";
import { CitizenFooter } from "@/components/layout/CitizenFooter";
import { CitizenHeader } from "@/components/layout/CitizenHeader";
import { COPY } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Lacak Laporan — LaporKota",
  description: "Pantau status dan riwayat tindak lanjut laporan menggunakan kode pelacakan.",
};

export default function LacakPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <CitizenHeader currentPath="/lacak" />

      <main id="konten-utama" className="mx-auto w-full max-w-[1040px] flex-1 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-[760px] space-y-6">
          <div className="space-y-2">
            <h1 className="text-[1.953rem] font-bold text-aspal">{COPY.track.pageTitle}</h1>
            <p className="max-w-[70ch] text-base text-batu">{COPY.track.subtitle}</p>
          </div>

          <TrackReportView action={trackReportAction} />
        </div>
      </main>

      <CitizenFooter />
    </div>
  );
}
