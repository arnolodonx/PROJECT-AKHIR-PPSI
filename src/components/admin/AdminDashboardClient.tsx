"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { UpdateStatusResult } from "@/app/actions/admin";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { CONTROL_BASE_CLASS } from "@/components/ui/Field";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { AdminReportListItem } from "@/lib/admin-queries";
import { CATEGORY_LABELS, REPORT_CATEGORIES, type ReportCategory } from "@/lib/constants";
import { COPY } from "@/lib/copy";
import { formatRelativeAge } from "@/lib/date";
import { REPORT_STATUSES, STATUS_LABELS, type ReportStatus } from "@/lib/status";
import { AdminReportDetail, type AdminReportDetailData } from "./AdminReportDetail";

interface AdminDashboardClientProps {
  items: AdminReportListItem[];
  totalCount: number;
  page: number;
  totalPages: number;
  selectedReport: AdminReportDetailData | null;
  filters: {
    status: ReportStatus | "ALL";
    category: ReportCategory | "ALL";
    q: string;
  };
  onUpdateStatus: (input: {
    reportId: string;
    newStatus: ReportStatus;
    note: string;
  }) => Promise<UpdateStatusResult>;
}

function buildAdminQueryString(params: {
  status: ReportStatus | "ALL";
  category: ReportCategory | "ALL";
  q: string;
  page?: number;
  selected?: string;
}): string {
  const qs = new URLSearchParams();
  if (params.status !== "ALL") qs.set("status", params.status);
  if (params.category !== "ALL") qs.set("category", params.category);
  if (params.q.trim()) qs.set("q", params.q.trim());
  if (params.page && params.page > 1) qs.set("page", String(params.page));
  if (params.selected) qs.set("selected", params.selected);
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export function AdminDashboardClient({
  items,
  totalCount,
  page,
  totalPages,
  selectedReport,
  filters,
  onUpdateStatus,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [searchText, setSearchText] = useState(filters.q);

  function navigateWithFilters(next: {
    status?: ReportStatus | "ALL";
    category?: ReportCategory | "ALL";
    q?: string;
    page?: number;
    selected?: string;
  }) {
    const query = buildAdminQueryString({
      status: next.status ?? filters.status,
      category: next.category ?? filters.category,
      q: next.q ?? filters.q,
      page: next.page ?? 1,
      selected: next.selected,
    });
    router.push(`/admin${query}`);
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigateWithFilters({ q: searchText, page: 1 });
  }

  function handleResetFilters() {
    setSearchText("");
    router.push("/admin");
  }

  const filterQueryOnly = buildAdminQueryString({
    status: filters.status,
    category: filters.category,
    q: filters.q,
    page,
  });

  return (
    <div className="space-y-6">
      {/* Bar filter: segmented control status + kategori + pencarian */}
      <section
        aria-label="Filter laporan"
        className="space-y-4 rounded-[10px] border border-garis bg-kertas p-4 sm:p-5"
      >
        <div role="group" aria-label="Filter status" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={filters.status === "ALL"}
            onClick={() => navigateWithFilters({ status: "ALL", page: 1 })}
            className={[
              "min-h-[44px] cursor-pointer rounded-[6px] border px-3 py-2 text-sm font-semibold",
              filters.status === "ALL"
                ? "border-aspal bg-aspal text-white"
                : "border-garis bg-kertas text-aspal hover:bg-permukaan",
            ].join(" ")}
          >
            {COPY.adminDashboard.allStatuses}
          </button>

          {REPORT_STATUSES.map((status) => {
            const active = filters.status === status;
            return (
              <button
                key={status}
                type="button"
                aria-pressed={active}
                onClick={() => navigateWithFilters({ status, page: 1 })}
                className={[
                  "min-h-[44px] cursor-pointer rounded-[6px] border px-3 py-2 text-sm font-semibold",
                  active
                    ? "border-aspal bg-aspal text-white"
                    : "border-garis bg-kertas text-aspal hover:bg-permukaan",
                ].join(" ")}
              >
                {STATUS_LABELS[status]}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-[240px_1fr]">
          <div>
            <label htmlFor="filter-category" className="sr-only">
              Filter kategori
            </label>
            <select
              id="filter-category"
              value={filters.category}
              onChange={(e) =>
                navigateWithFilters({
                  category: e.target.value as ReportCategory | "ALL",
                  page: 1,
                })
              }
              className={`${CONTROL_BASE_CLASS} border-garis`}
            >
              <option value="ALL">{COPY.adminDashboard.allCategories}</option>
              {REPORT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_LABELS[category]}
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <label htmlFor="filter-search" className="sr-only">
              Cari judul laporan
            </label>
            <input
              id="filter-search"
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={COPY.adminDashboard.searchPlaceholder}
              className={`${CONTROL_BASE_CLASS} border-garis`}
            />
            <Button type="submit" variant="secondary" className="shrink-0">
              <Search size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>Cari</span>
            </Button>
          </form>
        </div>
      </section>

      {items.length === 0 ? (
        <EmptyState
          title={COPY.adminDashboard.emptyTitle}
          description={COPY.adminDashboard.emptyDescription}
          actionLabel={COPY.adminDashboard.clearFilters}
          onAction={handleResetFilters}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
          {/* Panel kiri: Daftar laporan */}
          <section
            aria-label="Daftar laporan"
            className="overflow-hidden rounded-[10px] border border-garis bg-kertas"
          >
            {/* Mobile (< md): daftar bertumpuk menuju halaman detail penuh */}
            <ul className="divide-y divide-garis md:hidden">
              {items.map((item) => {
                const detailHref = `/admin/laporan/${item.id}${filterQueryOnly}`;
                return (
                  <li key={item.id}>
                    <Link
                      href={detailHref}
                      className="block space-y-2 p-4 no-underline hover:bg-permukaan"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge status={item.status} />
                        <span className="text-sm text-batu tabular-nums">
                          {formatRelativeAge(item.createdAt)}
                        </span>
                      </div>
                      <p className="text-base font-semibold text-aspal">{item.title}</p>
                      <p className="text-sm text-batu">
                        {CATEGORY_LABELS[item.category]} — {item.kecamatan}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Desktop (>= md): tabel padat dan terbaca */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-garis bg-permukaan text-aspal">
                    <th scope="col" className="px-4 py-3 font-semibold">
                      Judul
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Kategori
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Kecamatan
                    </th>
                    <th scope="col" className="px-3 py-3 font-semibold">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">
                      Umur
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-garis">
                  {items.map((item) => {
                    const isSelected = selectedReport?.id === item.id;
                    const selectHref = `/admin${buildAdminQueryString({
                      status: filters.status,
                      category: filters.category,
                      q: filters.q,
                      page,
                      selected: item.id,
                    })}`;

                    return (
                      <tr
                        key={item.id}
                        className={isSelected ? "bg-permukaan" : "hover:bg-permukaan/70"}
                      >
                        <td className="px-4 py-3 font-semibold text-aspal">
                          <Link
                            href={selectHref}
                            className="block min-h-[44px] py-2 text-aspal no-underline hover:text-hijau-rambu"
                          >
                            {item.title}
                          </Link>
                        </td>
                        <td className="px-3 py-3 text-batu">{CATEGORY_LABELS[item.category]}</td>
                        <td className="px-3 py-3 text-batu">{item.kecamatan}</td>
                        <td className="px-3 py-3">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-4 py-3 text-right text-batu tabular-nums">
                          {formatRelativeAge(item.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination 20 per halaman */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-garis px-4 py-3 text-sm text-batu">
              <span className="tabular-nums">
                Halaman {page} dari {totalPages} ({totalCount} laporan)
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={page <= 1}
                  onClick={() => navigateWithFilters({ page: page - 1 })}
                >
                  Sebelumnya
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={page >= totalPages}
                  onClick={() => navigateWithFilters({ page: page + 1 })}
                >
                  Berikutnya
                </Button>
              </div>
            </div>
          </section>

          {/* Panel kanan desktop: Detail laporan terpilih agar konteks daftar tetap terjaga */}
          <aside aria-label="Detail laporan terpilih" className="hidden lg:block">
            {selectedReport ? (
              <AdminReportDetail report={selectedReport} onUpdateStatus={onUpdateStatus} />
            ) : (
              <div className="rounded-[10px] border border-garis bg-kertas p-6">
                <h2 className="text-lg font-bold text-aspal">
                  {COPY.adminDashboard.selectPromptTitle}
                </h2>
                <p className="mt-2 max-w-[65ch] text-base text-batu">
                  {COPY.adminDashboard.selectPromptDescription}
                </p>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
