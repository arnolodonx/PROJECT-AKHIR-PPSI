import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { updateReportStatusAction } from "@/app/actions/admin";
import { AdminReportDetail } from "@/components/admin/AdminReportDetail";
import { AdminHeader } from "@/components/layout/AdminHeader";
import { getButtonClasses } from "@/components/ui/Button";
import { fetchAdminReportDetail, parseAdminFilterParams } from "@/lib/admin-queries";
import { COPY } from "@/lib/copy";
import { getAdminSession } from "@/lib/supabase/auth-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Detail Laporan — Admin LaporKota",
  description: "Pemeriksaan detail laporan dan pembaruan status.",
};

interface AdminReportDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminReportDetailPage({
  params,
  searchParams,
}: AdminReportDetailPageProps) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/masuk");
  }

  const { id } = await params;
  const rawParams = await searchParams;
  const filters = parseAdminFilterParams(rawParams);

  const report = await fetchAdminReportDetail(id);
  if (!report) {
    notFound();
  }

  const backParams = new URLSearchParams();
  if (filters.status !== "ALL") backParams.set("status", filters.status);
  if (filters.category !== "ALL") backParams.set("category", filters.category);
  if (filters.q) backParams.set("q", filters.q);
  if (filters.page > 1) backParams.set("page", String(filters.page));
  const backHref = backParams.toString() ? `/admin?${backParams.toString()}` : "/admin";

  return (
    <div className="flex min-h-screen flex-col bg-permukaan">
      <AdminHeader adminEmail={session.email} />

      <main id="konten-utama" className="mx-auto w-full max-w-[820px] flex-1 px-4 py-6 sm:px-6">
        <div className="mb-5 space-y-3">
          <Link href={backHref} className={getButtonClasses("secondary")}>
            <ArrowLeft size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{COPY.adminDashboard.backToList}</span>
          </Link>
          <h1 className="text-[1.953rem] font-bold text-aspal">Detail laporan</h1>
        </div>

        <AdminReportDetail report={report} onUpdateStatus={updateReportStatusAction} />
      </main>
    </div>
  );
}
