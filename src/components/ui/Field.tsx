import type { ReactNode } from "react";

export interface FieldInputProps {
  id: string;
  "aria-invalid": boolean | undefined;
  "aria-describedby": string | undefined;
  className: string;
}

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: (args: { inputProps: FieldInputProps }) => ReactNode;
}

export const CONTROL_BASE_CLASS =
  "w-full min-h-[44px] rounded-[6px] border bg-kertas px-3.5 py-2.5 text-base text-aspal placeholder:text-batu";

export function Field({ id, label, hint, error, required = false, children }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  const inputProps: FieldInputProps = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: `${CONTROL_BASE_CLASS} ${error ? "border-merah-rambu" : "border-garis"}`,
  };

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-base font-semibold text-aspal">
        {label}
        {required ? (
          <span className="ml-1 text-merah-rambu" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>

      {children({ inputProps })}

      {hint ? (
        <p id={hintId} className="text-sm text-batu">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="text-sm font-semibold text-merah-rambu">
          {error}
        </p>
      ) : null}
    </div>
  );
}
