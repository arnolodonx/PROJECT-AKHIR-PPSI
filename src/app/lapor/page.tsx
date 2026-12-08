import type { Metadata } from "next";
import Link from "next/link";
import { submitReportAction } from "@/app/actions/reports";
import { ReportForm } from "@/components/lapor/ReportForm";
import { CitizenFooter } from "@/components/layout/CitizenFooter";
import { CitizenHeader } from "@/components/layout/CitizenHeader";
import { COPY } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Buat Laporan — LaporKota",
  description: "Kirim laporan kerusakan fasilitas publik di Bandar Lampung.",
};

export default function LaporPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <CitizenHeader currentPath="/lapor" />

      <main id="konten-utama" className="mx-auto w-full max-w-[1040px] flex-1 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-[640px] space-y-6">
          <div className="space-y-2">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-hijau-rambu underline underline-offset-2"
            >
              {COPY.reportForm.backHome}
            </Link>
            <h1 className="text-[1.953rem] font-bold text-aspal">{COPY.reportForm.pageTitle}</h1>
          </div>

          <ReportForm action={submitReportAction} />
        </div>
      </main>

      <CitizenFooter />
    </div>
  );
}
