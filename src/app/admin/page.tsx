import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { updateReportStatusAction } from "@/app/actions/admin";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminHeader } from "@/components/layout/AdminHeader";
import {
  fetchAdminReportDetail,
  fetchAdminReportsList,
  parseAdminFilterParams,
} from "@/lib/admin-queries";
import { getAdminSession } from "@/lib/supabase/auth-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard Admin — LaporKota",
  description: "Kelola laporan warga dan perbarui status tindak lanjut.",
};

interface AdminPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminDashboardPage({ searchParams }: AdminPageProps) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/masuk");
  }

  const rawParams = await searchParams;
  const filters = parseAdminFilterParams(rawParams);
  const listResult = await fetchAdminReportsList(filters);

  const rawSelected = Array.isArray(rawParams.selected)
    ? rawParams.selected[0]
    : rawParams.selected;
  const targetSelectedId = rawSelected || listResult.items[0]?.id || "";
  const selectedReport = targetSelectedId ? await fetchAdminReportDetail(targetSelectedId) : null;

  return (
    <div className="flex min-h-screen flex-col bg-permukaan">
      <AdminHeader adminEmail={session.email} />

      <main id="konten-utama" className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6">
        <div className="mb-6">
          <h1 className="text-[1.953rem] font-bold text-aspal">Daftar laporan warga</h1>
        </div>

        <AdminDashboardClient
          items={listResult.items}
          totalCount={listResult.totalCount}
          page={listResult.page}
          totalPages={listResult.totalPages}
          selectedReport={selectedReport}
          filters={{
            status: filters.status,
            category: filters.category,
            q: filters.q,
          }}
          onUpdateStatus={updateReportStatusAction}
        />
      </main>
    </div>
  );
}
