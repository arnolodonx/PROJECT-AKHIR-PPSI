import Link from "next/link";
import { COPY } from "@/lib/copy";

interface CitizenHeaderProps {
  currentPath?: "/" | "/lapor" | "/lacak";
}

export function CitizenHeader({ currentPath }: CitizenHeaderProps) {
  return (
    <>
      <a href="#konten-utama" className="skip-link">
        {COPY.skipToContent}
      </a>
      <header className="border-b-2 border-garis bg-kertas">
        <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] px-1 text-lg font-bold text-aspal no-underline"
          >
            <span>{COPY.appName}</span>
            <span className="rounded-[6px] bg-permukaan px-2 py-0.5 text-sm font-semibold text-batu">
              {COPY.cityLabel}
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="flex flex-wrap items-center gap-1 sm:gap-2">
            <Link
              href="/lapor"
              aria-current={currentPath === "/lapor" ? "page" : undefined}
              className={[
                "inline-flex min-h-[44px] items-center rounded-[6px] px-3 text-sm font-semibold no-underline",
                currentPath === "/lapor"
                  ? "bg-hijau-rambu text-white"
                  : "text-aspal hover:bg-permukaan",
              ].join(" ")}
            >
              {COPY.nav.report}
            </Link>
            <Link
              href="/lacak"
              aria-current={currentPath === "/lacak" ? "page" : undefined}
              className={[
                "inline-flex min-h-[44px] items-center rounded-[6px] px-3 text-sm font-semibold no-underline",
                currentPath === "/lacak"
                  ? "bg-hijau-rambu text-white"
                  : "text-aspal hover:bg-permukaan",
              ].join(" ")}
            >
              {COPY.nav.track}
            </Link>
            <Link
              href="/admin"
              className="inline-flex min-h-[44px] items-center rounded-[6px] px-3 text-sm font-normal text-batu no-underline hover:bg-permukaan hover:text-aspal"
            >
              {COPY.nav.admin}
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
