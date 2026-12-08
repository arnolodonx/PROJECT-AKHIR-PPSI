"use client";

import { Lock, MapPin } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UpdateStatusResult } from "@/app/actions/admin";
import { Button } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Timeline } from "@/components/ui/Timeline";
import { Toast } from "@/components/ui/Toast";
import { CATEGORY_LABELS, type ReportCategory } from "@/lib/constants";
import { COPY } from "@/lib/copy";
import { formatJakartaDateOnly, formatJakartaDateTime } from "@/lib/date";
import {
  STATUS_ACTION_LABELS,
  STATUS_LABELS,
  allowedNextStatuses,
  isTerminalStatus,
  validateStatusNote,
  type ReportStatus,
} from "@/lib/status";

export interface AdminReportDetailData {
  id: string;
  title: string;
  category: ReportCategory;
  description: string;
  kecamatan: string;
  kelurahan: string | null;
  addressDetail: string;
  incidentDate: string | null;
  status: ReportStatus;
  photoUrl: string | null;
  createdAt: string;
  updatedAt: string;
  history: Array<{
    id: string;
    toStatus: ReportStatus;
    note: string;
    changedAt: string;
  }>;
}

interface AdminReportDetailProps {
  report: AdminReportDetailData;
  onUpdateStatus: (input: {
    reportId: string;
    newStatus: ReportStatus;
    note: string;
  }) => Promise<UpdateStatusResult>;
}

export function AdminReportDetail({ report, onUpdateStatus }: AdminReportDetailProps) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [pendingTerminalStatus, setPendingTerminalStatus] = useState<ReportStatus | null>(null);
  const [toast, setToast] = useState<{ message: string; variant: "success" | "error" } | null>(
    null
  );

  const nextStatuses = allowedNextStatuses(report.status);
  const terminal = isTerminalStatus(report.status);

  async function executeStatusUpdate(targetStatus: ReportStatus) {
    setIsUpdating(true);
    setNoteError(null);
    try {
      const result = await onUpdateStatus({
        reportId: report.id,
        newStatus: targetStatus,
        note: note.trim(),
      });

      if (result.status === "success") {
        setNote("");
        setPendingTerminalStatus(null);
        setToast({ message: result.message, variant: "success" });
        router.refresh();
        return;
      }

      if (result.status === "validation_error") {
        setNoteError(result.error);
        setPendingTerminalStatus(null);
        return;
      }

      setPendingTerminalStatus(null);
      setToast({ message: result.error, variant: "error" });
    } catch {
      setPendingTerminalStatus(null);
      setToast({
        message: "Gagal memperbarui status karena gangguan jaringan.",
        variant: "error",
      });
    } finally {
      setIsUpdating(false);
    }
  }

  function handleActionClick(targetStatus: ReportStatus) {
    const check = validateStatusNote(targetStatus, note);
    if (!check.valid) {
      setNoteError(check.error ?? "Catatan tidak valid.");
      return;
    }

    setNoteError(null);

    if (isTerminalStatus(targetStatus)) {
      setPendingTerminalStatus(targetStatus);
      return;
    }

    void executeStatusUpdate(targetStatus);
  }

  return (
    <div className="space-y-6">
      <section className="space-y-4 rounded-[10px] border border-garis bg-kertas p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={report.status} />
          <span className="text-sm text-batu">Masuk {formatJakartaDateTime(report.createdAt)}</span>
        </div>

        <h2 className="text-xl font-bold text-aspal">{report.title}</h2>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-batu">
          <span className="inline-flex items-center gap-1.5 font-semibold text-aspal">
            <CategoryIcon category={report.category} />
            <span>{CATEGORY_LABELS[report.category]}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={20} strokeWidth={1.75} aria-hidden="true" className="text-batu" />
            <span>
              {report.kecamatan}
              {report.kelurahan ? `, ${report.kelurahan}` : ""} — {report.addressDetail}
            </span>
          </span>
        </div>

        {report.incidentDate ? (
          <p className="text-sm text-batu">
            Tanggal kejadian: {formatJakartaDateOnly(report.incidentDate)}
          </p>
        ) : null}

        <p className="max-w-[70ch] text-base text-aspal">{report.description}</p>

        {report.photoUrl ? (
          <div className="pt-2">
            <Image
              src={report.photoUrl}
              alt={COPY.track.photoAlt}
              width={1200}
              height={800}
              unoptimized={
                report.photoUrl.startsWith("/api/local-photo") ||
                report.photoUrl.startsWith("http://127.0.0.1") ||
                report.photoUrl.startsWith("http://localhost")
              }
              className="max-h-80 w-full rounded-[6px] border border-garis object-cover"
            />
          </div>
        ) : null}
      </section>

      <section className="space-y-4 rounded-[10px] border border-garis bg-kertas p-5 sm:p-6">
        <h3 className="text-lg font-bold text-aspal">Tindakan status</h3>

        {terminal ? (
          <div className="flex items-start gap-2.5 rounded-[6px] border border-garis bg-permukaan p-4 text-sm text-aspal">
            <Lock size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-batu" />
            <p>{COPY.adminDashboard.terminalNotice}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <Field
              id={`status-note-${report.id}`}
              label={COPY.adminDashboard.noteLabel}
              hint={COPY.adminDashboard.noteHint}
              error={noteError ?? undefined}
            >
              {({ inputProps }) => (
                <textarea
                  {...inputProps}
                  rows={3}
                  maxLength={500}
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value);
                    if (noteError) setNoteError(null);
                  }}
                  placeholder="Tulis catatan peninjauan, progres, atau alasan keputusan..."
                />
              )}
            </Field>

            <div className="flex flex-wrap gap-2.5">
              {nextStatuses.map((targetStatus) => {
                const actionLabel =
                  STATUS_ACTION_LABELS[targetStatus as Exclude<ReportStatus, "MENUNGGU">];
                const variant =
                  targetStatus === "DITOLAK"
                    ? "danger"
                    : targetStatus === "SELESAI" ||
                        targetStatus === "DIPROSES" ||
                        targetStatus === "DITINJAU"
                      ? "primary"
                      : "secondary";

                return (
                  <Button
                    key={targetStatus}
                    type="button"
                    variant={
                      targetStatus === "DITINJAU" && report.status === "DIPROSES"
                        ? "secondary"
                        : variant
                    }
                    disabled={isUpdating}
                    onClick={() => handleActionClick(targetStatus)}
                  >
                    {actionLabel}
                  </Button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-[10px] border border-garis bg-kertas p-5 sm:p-6">
        <h3 className="text-lg font-bold text-aspal">{COPY.track.historyTitle}</h3>
        <Timeline items={report.history} currentStatus={report.status} />
      </section>

      <Dialog
        open={pendingTerminalStatus !== null}
        title={COPY.adminDashboard.confirmTitle}
        description={
          pendingTerminalStatus
            ? `Anda akan mengubah status laporan menjadi "${STATUS_LABELS[pendingTerminalStatus]}". ${COPY.adminDashboard.confirmDescription}`
            : COPY.adminDashboard.confirmDescription
        }
        confirmLabel={COPY.adminDashboard.confirmProceed}
        cancelLabel={COPY.adminDashboard.confirmCancel}
        confirmVariant={pendingTerminalStatus === "DITOLAK" ? "danger" : "primary"}
        isLoading={isUpdating}
        onConfirm={() => {
          if (pendingTerminalStatus) {
            void executeStatusUpdate(pendingTerminalStatus);
          }
        }}
        onCancel={() => setPendingTerminalStatus(null)}
      />

      {toast ? (
        <Toast message={toast.message} variant={toast.variant} onClose={() => setToast(null)} />
      ) : null}
    </div>
  );
}
