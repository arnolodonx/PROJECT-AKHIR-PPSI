"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";

interface ToastProps {
  message: string;
  variant?: "success" | "error";
  onClose: () => void;
}

export function Toast({ message, variant = "success", onClose }: ToastProps) {
  const isError = variant === "error";

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        "fixed bottom-4 right-4 z-50 flex max-w-md items-center gap-3 rounded-[10px] border px-4 py-3",
        isError
          ? "border-merah-rambu bg-merah-rambu-bg text-aspal"
          : "border-hijau-rambu bg-kertas text-aspal",
      ].join(" ")}
    >
      {isError ? (
        <AlertCircle
          size={20}
          strokeWidth={1.75}
          aria-hidden="true"
          className="shrink-0 text-merah-rambu"
        />
      ) : (
        <CheckCircle2
          size={20}
          strokeWidth={1.75}
          aria-hidden="true"
          className="shrink-0 text-hijau-rambu"
        />
      )}
      <p className="text-sm font-semibold text-aspal">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="ml-auto inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[6px] text-batu hover:bg-permukaan hover:text-aspal cursor-pointer"
      >
        <X size={20} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}
