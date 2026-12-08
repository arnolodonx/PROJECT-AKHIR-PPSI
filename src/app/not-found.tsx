import Link from "next/link";
import { CitizenFooter } from "@/components/layout/CitizenFooter";
import { CitizenHeader } from "@/components/layout/CitizenHeader";
import { getButtonClasses } from "@/components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <CitizenHeader />
      <main id="konten-utama" className="mx-auto w-full max-w-[640px] flex-1 px-4 py-12">
        <div className="space-y-4 rounded-[10px] border border-garis bg-kertas p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-aspal">Halaman tidak ditemukan</h1>
          <p className="text-base text-batu">
            Tautan yang Anda buka tidak tersedia atau sudah dipindahkan.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/" className={getButtonClasses("primary")}>
              Kembali ke beranda
            </Link>
            <Link href="/lacak" className={getButtonClasses("secondary")}>
              Lacak laporan
            </Link>
          </div>
        </div>
      </main>
      <CitizenFooter />
    </div>
  );
}
