"use client";

import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { Button, getButtonClasses } from "@/components/ui/Button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      id="konten-utama"
      className="mx-auto flex min-h-screen max-w-[640px] items-center px-4 py-12"
    >
      <div className="w-full space-y-4 rounded-[10px] border border-merah-rambu bg-kertas p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <AlertCircle
            size={20}
            strokeWidth={1.75}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-merah-rambu"
          />
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-aspal">Terjadi gangguan sementara</h1>
            <p className="text-base text-batu">
              Halaman gagal dimuat karena kesalahan sistem. Data Anda tidak berubah. Silakan coba
              muat ulang.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button type="button" variant="primary" onClick={() => reset()}>
            Muat ulang
          </Button>
          <Link href="/" className={getButtonClasses("secondary")}>
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
