import { ExternalLink, Info } from "lucide-react";
import Link from "next/link";
import { CitizenFooter } from "@/components/layout/CitizenFooter";
import { CitizenHeader } from "@/components/layout/CitizenHeader";
import { getButtonClasses } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { TrackingSign } from "@/components/ui/TrackingSign";
import { CATEGORY_EXAMPLES, CATEGORY_LABELS, REPORT_CATEGORIES } from "@/lib/constants";
import { COPY } from "@/lib/copy";
import { OFFICIAL_CHANNELS } from "@/lib/official-channels";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <CitizenHeader currentPath="/" />

      <main
        id="konten-utama"
        className="mx-auto w-full max-w-[1040px] flex-1 px-4 py-8 sm:px-6 sm:py-12"
      >
        {/* Hero langsung pada tugas */}
        <section
          aria-labelledby="hero-title"
          className="grid gap-8 rounded-[10px] border border-garis bg-kertas p-6 sm:p-8 lg:grid-cols-[1fr_320px] lg:items-center"
        >
          <div className="space-y-5">
            <h1
              id="hero-title"
              className="max-w-[24ch] text-[1.953rem] font-bold tracking-tight text-aspal sm:text-[2.441rem]"
            >
              {COPY.home.heroTitle}
            </h1>
            <p className="max-w-[62ch] text-base text-batu">{COPY.home.heroDescription}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/lapor" className={getButtonClasses("primary")}>
                {COPY.home.primaryAction}
              </Link>
              <Link href="/lacak" className={getButtonClasses("secondary")}>
                {COPY.home.secondaryAction}
              </Link>
            </div>
          </div>

          <div className="w-full max-w-xs space-y-2.5 lg:justify-self-end">
            <TrackingSign
              label={COPY.home.sampleCodeLabel}
              code={COPY.home.sampleCodeValue}
              size="sm"
            />
            <p className="text-sm text-batu">
              Simpan kode unik ini setelah melapor untuk memantau status tanpa akun.
            </p>
          </div>
        </section>

        {/* Cara kerja (3 langkah bernomor) */}
        <section aria-labelledby="how-it-works-title" className="mt-12">
          <h2 id="how-it-works-title" className="text-[1.563rem] font-bold text-aspal">
            {COPY.home.howItWorksTitle}
          </h2>
          <ol className="mt-5 divide-y divide-garis overflow-hidden rounded-[10px] border border-garis bg-kertas md:grid md:grid-cols-3 md:divide-x md:divide-y-0">
            {COPY.home.steps.map((step, idx) => (
              <li key={step.title} className="space-y-2.5 p-5 sm:p-6">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] bg-hijau-rambu text-sm font-bold text-white tabular-nums">
                  {idx + 1}
                </span>
                <h3 className="text-lg font-semibold text-aspal">{step.title}</h3>
                <p className="max-w-[65ch] text-base text-batu">{step.description}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Empat kategori sebagai daftar berikon dengan contoh nyata */}
        <section aria-labelledby="categories-title" className="mt-12">
          <h2 id="categories-title" className="text-[1.563rem] font-bold text-aspal">
            {COPY.home.categoriesTitle}
          </h2>
          <ul className="mt-5 divide-y divide-garis overflow-hidden rounded-[10px] border border-garis bg-kertas md:grid md:grid-cols-2 md:divide-y-0">
            {REPORT_CATEGORIES.map((category, index) => (
              <li
                key={category}
                className={[
                  "flex items-start gap-3.5 p-5",
                  index < 2 ? "md:border-b md:border-garis" : "",
                  index % 2 === 0 ? "md:border-r md:border-garis" : "",
                ].join(" ")}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] bg-permukaan">
                  <CategoryIcon category={category} />
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-base font-semibold text-aspal">
                    {CATEGORY_LABELS[category]}
                  </h3>
                  <p className="text-sm text-batu">{CATEGORY_EXAMPLES[category]}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Panel keterangan prototipe + tautan kanal resmi */}
        <section
          aria-labelledby="prototype-info-title"
          className="mt-12 rounded-[10px] border border-garis bg-kertas p-5 sm:p-6"
        >
          <div className="flex items-start gap-3">
            <Info
              size={20}
              strokeWidth={1.75}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-hijau-rambu"
            />
            <div className="space-y-3">
              <h2 id="prototype-info-title" className="text-lg font-bold text-aspal">
                {COPY.home.prototypeTitle}
              </h2>
              <p className="max-w-[70ch] text-base text-batu">{COPY.home.prototypeBody}</p>
              <ul className="space-y-2 pt-1">
                {OFFICIAL_CHANNELS.map((channel) => (
                  <li key={channel.url} className="text-sm">
                    <a
                      href={channel.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-hijau-rambu underline underline-offset-2"
                    >
                      <span>{channel.name}</span>
                      <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
                    </a>
                    <span className="block text-batu sm:ml-2 sm:inline">
                      — {channel.description}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <CitizenFooter />
    </div>
  );
}
