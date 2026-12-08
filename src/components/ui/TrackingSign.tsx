interface TrackingSignProps {
  label: string;
  code: string;
  size?: "sm" | "lg";
  animateIn?: boolean;
}

/**
 * Elemen khas "rambu kota": papan hijau rambu berbingkai dalam putih 3px membulat,
 * teks Overpass Mono rata tengah dengan jarak huruf lebar, dan satu strip kuning marka.
 * Satu-satunya komponen di aplikasi yang menggunakan bayangan.
 */
export function TrackingSign({ label, code, size = "lg", animateIn = false }: TrackingSignProps) {
  const isLarge = size === "lg";

  return (
    <div
      className={[
        "overflow-hidden rounded-[14px] bg-hijau-rambu text-white",
        "shadow-[0_10px_24px_-6px_rgba(31,42,46,0.28)]",
        animateIn ? "animate-sign-reveal" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={isLarge ? "p-4 sm:p-5" : "p-3"}>
        <div
          className={[
            "rounded-[10px] border-[3px] border-white text-center",
            isLarge ? "px-4 py-5 sm:px-6 sm:py-6" : "px-3 py-3.5",
          ].join(" ")}
        >
          <p
            className={
              isLarge
                ? "text-sm font-semibold text-white/95"
                : "text-xs font-semibold text-white/95"
            }
          >
            {label}
          </p>
          <p
            data-testid="tracking-code-value"
            className={[
              "mt-2 font-mono font-bold text-white select-all",
              isLarge
                ? "text-xl tracking-[0.12em] sm:text-2xl sm:tracking-[0.16em]"
                : "text-base tracking-[0.12em] sm:text-lg",
            ].join(" ")}
          >
            {code}
          </p>
        </div>
      </div>
      <div className={isLarge ? "h-2.5 w-full bg-kuning-marka" : "h-2 w-full bg-kuning-marka"} />
    </div>
  );
}
