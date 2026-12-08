import { COPY } from "@/lib/copy";
import { OFFICIAL_CHANNELS } from "@/lib/official-channels";

export function CitizenFooter() {
  return (
    <footer className="mt-16 border-t border-garis bg-kertas">
      <div className="mx-auto flex max-w-[1040px] flex-col gap-4 px-4 py-8 text-sm text-batu sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="max-w-[65ch]">
          {COPY.appName} — Prototipe akademik mata kuliah PPSI untuk wilayah {COPY.cityLabel}. Tidak
          terhubung dengan instansi pemerintah.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          {OFFICIAL_CHANNELS.map((channel) => (
            <a
              key={channel.url}
              href={channel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center font-semibold text-hijau-rambu underline underline-offset-2"
            >
              {channel.name.split(" (")[0]}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
