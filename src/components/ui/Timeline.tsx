import { COPY } from "@/lib/copy";
import { formatJakartaDateTime } from "@/lib/date";
import { allowedNextStatuses, STATUS_LABELS, type ReportStatus } from "@/lib/status";
import { StatusBadge } from "./StatusBadge";

export interface TimelineEntry {
  id: string;
  toStatus: ReportStatus;
  note: string;
  changedAt: string;
}

interface TimelineProps {
  items: TimelineEntry[];
  currentStatus: ReportStatus;
}

export function Timeline({ items, currentStatus }: TimelineProps) {
  const nextStatuses = allowedNextStatuses(currentStatus);

  return (
    <ol className="relative space-y-6 border-l-2 border-garis pl-6">
      {items.map((item, index) => {
        const isLatest = index === items.length - 1;
        return (
          <li key={item.id} className="relative">
            <span
              aria-hidden="true"
              className={[
                "absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2",
                isLatest ? "border-hijau-rambu bg-hijau-rambu" : "border-batu bg-kertas",
              ].join(" ")}
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={item.toStatus} />
                <time dateTime={item.changedAt} className="text-sm text-batu">
                  {formatJakartaDateTime(item.changedAt)}
                </time>
              </div>
              {item.note ? <p className="max-w-[70ch] text-base text-aspal">{item.note}</p> : null}
            </div>
          </li>
        );
      })}

      {nextStatuses.length > 0 ? (
        <li className="relative opacity-75">
          <span
            aria-hidden="true"
            className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-dashed border-batu bg-permukaan"
          />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-batu">{COPY.track.nextPossibleLabel}</p>
            <p className="text-sm text-batu">
              {nextStatuses.map((status) => STATUS_LABELS[status]).join(" atau ")}
            </p>
          </div>
        </li>
      ) : null}
    </ol>
  );
}
