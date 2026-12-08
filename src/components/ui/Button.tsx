import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
  loadingText?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-hijau-rambu text-white border border-hijau-rambu hover:bg-hijau-rambu-hover disabled:opacity-60",
  secondary: "bg-kertas text-aspal border border-garis hover:bg-permukaan disabled:opacity-60",
  danger:
    "bg-merah-rambu text-white border border-merah-rambu hover:opacity-90 disabled:opacity-60",
  ghost:
    "bg-transparent text-aspal border border-transparent hover:bg-permukaan disabled:opacity-60",
};

export function getButtonClasses(variant: ButtonVariant = "primary", className = ""): string {
  return [
    "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2",
    "rounded-[6px] px-4 py-2.5 text-base font-semibold",
    "transition-colors cursor-pointer disabled:cursor-not-allowed",
    VARIANT_CLASSES[variant],
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    isLoading = false,
    loadingText,
    disabled,
    className = "",
    children,
    ...rest
  },
  ref
) {
  return (
    <button
      ref={ref}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={getButtonClasses(variant, className)}
      {...rest}
    >
      {isLoading && loadingText ? loadingText : children}
    </button>
  );
});
