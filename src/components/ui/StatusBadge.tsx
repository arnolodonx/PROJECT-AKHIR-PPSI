import { CheckCircle2, Clock, Eye, Wrench, XCircle } from "lucide-react";
import { STATUS_LABELS, type ReportStatus } from "@/lib/status";

interface StatusBadgeProps {
  status: ReportStatus;
  className?: string;
}

const STATUS_STYLE: Record<ReportStatus, string> = {
  MENUNGGU: "bg-kuning-marka text-aspal",
  DITINJAU: "bg-biru-tinjau text-white",
  DIPROSES: "bg-oranye-proses text-white",
  SELESAI: "bg-hijau-rambu text-white",
  DITOLAK: "bg-merah-rambu text-white",
};

function StatusIcon({ status }: { status: ReportStatus }) {
  const props = {
    size: 20,
    strokeWidth: 1.75,
    "aria-hidden": true as const,
    className: "shrink-0",
  };
  switch (status) {
    case "MENUNGGU":
      return <Clock {...props} />;
    case "DITINJAU":
      return <Eye {...props} />;
    case "DIPROSES":
      return <Wrench {...props} />;
    case "SELESAI":
      return <CheckCircle2 {...props} />;
    case "DITOLAK":
      return <XCircle {...props} />;
  }
}

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-sm font-semibold leading-none ${STATUS_STYLE[status]} ${className}`}
    >
      <StatusIcon status={status} />
      <span>{STATUS_LABELS[status]}</span>
    </span>
  );
}
