"use client";

import { AlertTriangle, Check, Copy, Download } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { TrackingSign } from "@/components/ui/TrackingSign";
import { COPY } from "@/lib/copy";

interface ConfirmationViewProps {
  trackingCode: string;
}

export function ConfirmationView({ trackingCode }: ConfirmationViewProps) {
  const [copied, setCopied] = useState(false);
  const [hasSavedCode, setHasSavedCode] = useState(false);

  useEffect(() => {
    if (hasSavedCode) return;

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasSavedCode]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(trackingCode);
      setCopied(true);
      setHasSavedCode(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Tetap tandai jika clipboard tidak tersedia pada browser tertentu; user bisa memilih teks
    }
  }

  function handleDownload() {
    const content = [
      "LaporKota — Kode Pelacakan Laporan",
      "==================================",
      `Kode Pelacakan : ${trackingCode}`,
      "",
      "Simpan kode ini untuk memantau status laporan Anda di halaman Lacak laporan.",
      COPY.confirmation.prototypeReminder,
      "",
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kode-${trackingCode}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setHasSavedCode(true);
  }

  return (
    <section
      aria-labelledby="confirmation-heading"
      className="mx-auto max-w-[640px] space-y-6 rounded-[10px] border border-garis bg-kertas p-6 sm:p-8"
    >
      <div className="space-y-2">
        <h1 id="confirmation-heading" className="text-2xl font-bold text-aspal">
          {COPY.confirmation.title}
        </h1>
        <p className="max-w-[70ch] text-base text-batu">{COPY.confirmation.warning}</p>
      </div>

      <TrackingSign label={COPY.confirmation.signLabel} code={trackingCode} size="lg" animateIn />

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="primary" onClick={handleCopy}>
          {copied ? (
            <>
              <Check size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>{COPY.confirmation.copiedButton}</span>
            </>
          ) : (
            <>
              <Copy size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>{COPY.confirmation.copyButton}</span>
            </>
          )}
        </Button>

        <Button type="button" variant="secondary" onClick={handleDownload}>
          <Download size={20} strokeWidth={1.75} aria-hidden="true" />
          <span>{COPY.confirmation.downloadButton}</span>
        </Button>
      </div>

      <div className="flex items-start gap-3 rounded-[6px] border border-garis bg-permukaan p-4">
        <AlertTriangle
          size={20}
          strokeWidth={1.75}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-oranye-proses"
        />
        <p className="max-w-[70ch] text-sm text-aspal">{COPY.confirmation.prototypeReminder}</p>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-garis pt-4">
        <Link href="/lacak" className={getButtonClasses("secondary")}>
          {COPY.confirmation.trackNow}
        </Link>
        <Link href="/" className={getButtonClasses("ghost")}>
          {COPY.confirmation.backHome}
        </Link>
      </div>
    </section>
  );
}
