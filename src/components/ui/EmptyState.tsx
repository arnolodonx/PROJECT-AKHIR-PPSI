import { Inbox } from "lucide-react";
import { Button } from "./Button";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="rounded-[10px] border border-garis bg-kertas p-8 text-left">
      <div className="flex items-start gap-3">
        <Inbox
          size={20}
          strokeWidth={1.75}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-batu"
        />
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-aspal">{title}</h2>
          <p className="max-w-[70ch] text-base text-batu">{description}</p>
          {actionLabel && onAction ? (
            <div className="pt-2">
              <Button type="button" variant="secondary" onClick={onAction}>
                {actionLabel}
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
