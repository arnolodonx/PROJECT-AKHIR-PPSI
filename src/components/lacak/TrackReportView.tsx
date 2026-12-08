"use client";

import { AlertCircle, MapPin, Search } from "lucide-react";
import Image from "next/image";
import { useState, type FormEvent } from "react";
import type { TrackReportResult } from "@/app/actions/reports";
import { Button } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Field } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Timeline } from "@/components/ui/Timeline";
import { CATEGORY_LABELS } from "@/lib/constants";
import { COPY } from "@/lib/copy";
import { formatJakartaDateOnly, formatJakartaDateTime } from "@/lib/date";
import { formatTrackingCodeInput } from "@/lib/tracking-code";

interface TrackReportViewProps {
  action: (formData: FormData) => Promise<TrackReportResult>;
}

export function TrackReportView({ action }: TrackReportViewProps) {
  const [codeInput, setCodeInput] = useState("");
  const [result, setResult] = useState<TrackReportResult>({ status: "idle" });
  const [isSearching, setIsSearching] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSearching) return;

    setIsSearching(true);
    try {
      const payload = new FormData();
      payload.set("code", codeInput);
      const response = await action(payload);
      setResult(response);
    } catch {
      setResult({
        status: "error",
        error: COPY.track.systemError,
      });
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <div className="mx-auto max-w-[760px] space-y-8">
      <section className="rounded-[10px] border border-garis bg-kertas p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field id="track-code-input" label={COPY.track.inputLabel} hint={COPY.track.inputHint}>
            {({ inputProps }) => (
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  {...inputProps}
                  name="code"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={17}
                  placeholder={COPY.track.inputPlaceholder}
                  value={codeInput}
                  onChange={(e) => setCodeInput(formatTrackingCodeInput(e.target.value))}
                  className={`${inputProps.className} font-mono uppercase tracking-[0.08em]`}
                />
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isSearching}
                  loadingText={COPY.track.searchingButton}
                  className="shrink-0"
                >
                  <Search size={20} strokeWidth={1.75} aria-hidden="true" />
                  <span>{COPY.track.submitButton}</span>
                </Button>
              </div>
            )}
          </Field>
        </form>
      </section>

      {isSearching ? (
        <section
          aria-label="Memuat hasil pelacakan"
          className="space-y-4 rounded-[10px] border border-garis bg-kertas p-6"
        >
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-24 w-full" />
        </section>
      ) : null}

      {!isSearching && result.status === "idle" ? (
        <section className="space-y-4 rounded-[10px] border border-garis bg-kertas p-5 sm:p-6">
          <h2 className="text-lg font-bold text-aspal">Arti status laporan</h2>
          <ul className="space-y-3 text-sm text-batu">
            <li className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status="MENUNGGU" />
              <span>Laporan baru masuk dan menunggu pemeriksaan admin.</span>
            </li>
            <li className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status="DITINJAU" />
              <span>Admin sedang memeriksa kelengkapan lokasi dan bukti.</span>
            </li>
            <li className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status="DIPROSES" />
              <span>Laporan masuk ke tahap penanganan simulasi.</span>
            </li>
            <li className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status="SELESAI" />
              <span>Penanganan selesai dicatat dengan ringkasan hasil.</span>
            </li>
            <li className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status="DITOLAK" />
              <span>Laporan tidak memenuhi syarat disertai alasan admin.</span>
            </li>
          </ul>
        </section>
      ) : null}

      {!isSearching && (result.status === "not_found" || result.status === "error") ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-[10px] border border-merah-rambu bg-merah-rambu-bg p-4 text-aspal"
        >
          <AlertCircle
            size={20}
            strokeWidth={1.75}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-merah-rambu"
          />
          <p className="text-base font-semibold text-merah-rambu">{result.error}</p>
        </div>
      ) : null}

      {!isSearching && result.status === "found" ? (
        <div className="space-y-6">
          <section className="space-y-4 rounded-[10px] border border-garis bg-kertas p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge status={result.report.status} />
              <span className="text-sm text-batu">
                Dilaporkan {formatJakartaDateTime(result.report.createdAt)}
              </span>
            </div>

            <h2 className="text-xl font-bold text-aspal">{result.report.title}</h2>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-batu">
              <span className="inline-flex items-center gap-1.5 font-semibold text-aspal">
                <CategoryIcon category={result.report.category} />
                <span>{CATEGORY_LABELS[result.report.category]}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={20} strokeWidth={1.75} aria-hidden="true" className="text-batu" />
                <span>
                  {result.report.kecamatan}
                  {result.report.kelurahan ? `, ${result.report.kelurahan}` : ""} —{" "}
                  {result.report.addressDetail}
                </span>
              </span>
            </div>

            {result.report.incidentDate ? (
              <p className="text-sm text-batu">
                Tanggal kejadian: {formatJakartaDateOnly(result.report.incidentDate)}
              </p>
            ) : null}

            <p className="max-w-[70ch] text-base text-aspal">{result.report.description}</p>

            {result.report.photoUrl ? (
              <div className="pt-2">
                <Image
                  src={result.report.photoUrl}
                  alt={COPY.track.photoAlt}
                  width={1200}
                  height={800}
                  unoptimized={
                    result.report.photoUrl.startsWith("/api/local-photo") ||
                    result.report.photoUrl.startsWith("http://127.0.0.1") ||
                    result.report.photoUrl.startsWith("http://localhost")
                  }
                  className="max-h-96 w-full rounded-[6px] border border-garis object-cover"
                />
              </div>
            ) : null}
          </section>

          <section className="space-y-5 rounded-[10px] border border-garis bg-kertas p-5 sm:p-6">
            <h2 className="text-xl font-bold text-aspal">{COPY.track.historyTitle}</h2>
            <Timeline items={result.report.history} currentStatus={result.report.status} />
          </section>
        </div>
      ) : null}
    </div>
  );
}
