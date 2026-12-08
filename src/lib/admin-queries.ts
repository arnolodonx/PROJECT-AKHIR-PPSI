import "server-only";
import { REPORT_CATEGORIES, type ReportCategory } from "./constants";
import { isSupabaseConfigured } from "./local/config";
import { getAdminReportDetailLocal, listAdminReportsLocal } from "./local/store";
import { REPORT_STATUSES, type ReportStatus } from "./status";
import { createServiceClient, createSignedPhotoUrl } from "./supabase/service";
import type { ReportRow, StatusHistoryRow } from "./supabase/types";

export const ADMIN_PAGE_SIZE = 20;

export interface AdminFilterParams {
  status: ReportStatus | "ALL";
  category: ReportCategory | "ALL";
  q: string;
  page: number;
}

export interface AdminReportListItem {
  id: string;
  title: string;
  category: ReportCategory;
  kecamatan: string;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminReportDetailResult {
  id: string;
  title: string;
  category: ReportCategory;
  description: string;
  kecamatan: string;
  kelurahan: string | null;
  addressDetail: string;
  incidentDate: string | null;
  status: ReportStatus;
  photoUrl: string | null;
  createdAt: string;
  updatedAt: string;
  history: Array<{
    id: string;
    toStatus: ReportStatus;
    note: string;
    changedAt: string;
  }>;
}

export function parseAdminFilterParams(
  raw: Record<string, string | string[] | undefined>
): AdminFilterParams {
  const getSingle = (key: string) => {
    const val = raw[key];
    return Array.isArray(val) ? (val[0] ?? "") : (val ?? "");
  };

  const rawStatus = getSingle("status");
  const status = REPORT_STATUSES.includes(rawStatus as ReportStatus)
    ? (rawStatus as ReportStatus)
    : "ALL";

  const rawCategory = getSingle("category");
  const category = REPORT_CATEGORIES.includes(rawCategory as ReportCategory)
    ? (rawCategory as ReportCategory)
    : "ALL";

  const q = getSingle("q").trim().slice(0, 100);

  const parsedPage = Number.parseInt(getSingle("page"), 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  return { status, category, q, page };
}

export async function fetchAdminReportsList(filters: AdminFilterParams): Promise<{
  items: AdminReportListItem[];
  totalCount: number;
  page: number;
  totalPages: number;
}> {
  if (!isSupabaseConfigured()) {
    return listAdminReportsLocal({
      status: filters.status,
      category: filters.category,
      q: filters.q,
      page: filters.page,
      pageSize: ADMIN_PAGE_SIZE,
    });
  }

  const supabase = createServiceClient();
  const from = (filters.page - 1) * ADMIN_PAGE_SIZE;
  const to = from + ADMIN_PAGE_SIZE - 1;

  let query = supabase
    .from("reports")
    .select("id, title, category, kecamatan, status, created_at, updated_at", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.status !== "ALL") {
    query = query.eq("status", filters.status);
  }

  if (filters.category !== "ALL") {
    query = query.eq("category", filters.category);
  }

  if (filters.q) {
    query = query.ilike("title", `%${filters.q}%`);
  }

  const { data, count, error } = await query;

  if (error) {
    throw new Error(`Gagal memuat daftar laporan: ${error.message}`);
  }

  const rows = (data ?? []) as Pick<
    ReportRow,
    "id" | "title" | "category" | "kecamatan" | "status" | "created_at" | "updated_at"
  >[];
  const totalCount = count ?? rows.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / ADMIN_PAGE_SIZE));

  return {
    items: rows.map((row) => ({
      id: row.id,
      title: row.title,
      category: row.category,
      kecamatan: row.kecamatan,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
    totalCount,
    page: Math.min(filters.page, totalPages),
    totalPages,
  };
}

export async function fetchAdminReportDetail(id: string): Promise<AdminReportDetailResult | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return null;
  }

  if (!isSupabaseConfigured()) {
    return getAdminReportDetailLocal(id);
  }

  const supabase = createServiceClient();

  const { data: reportData, error: reportError } = await supabase
    .from("reports")
    .select(
      "id, title, category, description, kecamatan, kelurahan, address_detail, incident_date, photo_path, status, created_at, updated_at"
    )
    .eq("id", id)
    .maybeSingle();

  if (reportError) {
    throw new Error(`Gagal memuat detail laporan: ${reportError.message}`);
  }

  if (!reportData) {
    return null;
  }

  const report = reportData as Omit<ReportRow, "tracking_code_hash">;

  const { data: historyData, error: historyError } = await supabase
    .from("status_history")
    .select("id, to_status, note, changed_at")
    .eq("report_id", report.id)
    .order("changed_at", { ascending: true });

  if (historyError) {
    throw new Error(`Gagal memuat riwayat status: ${historyError.message}`);
  }

  const historyRows = (historyData ?? []) as Pick<
    StatusHistoryRow,
    "id" | "to_status" | "note" | "changed_at"
  >[];

  const photoUrl = await createSignedPhotoUrl(supabase, report.photo_path);

  return {
    id: report.id,
    title: report.title,
    category: report.category,
    description: report.description,
    kecamatan: report.kecamatan,
    kelurahan: report.kelurahan,
    addressDetail: report.address_detail,
    incidentDate: report.incident_date,
    status: report.status,
    photoUrl,
    createdAt: report.created_at,
    updatedAt: report.updated_at,
    history: historyRows.map((row) => ({
      id: row.id,
      toStatus: row.to_status,
      note: row.note,
      changedAt: row.changed_at,
    })),
  };
}
