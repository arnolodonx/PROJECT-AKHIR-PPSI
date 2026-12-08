import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { adminLoginAction } from "@/app/actions/admin";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { COPY } from "@/lib/copy";
import { getAdminSession } from "@/lib/supabase/auth-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk Admin — LaporKota",
  description: "Halaman masuk pengelola LaporKota Bandar Lampung.",
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-screen flex-col bg-permukaan">
      <a href="#konten-utama" className="skip-link">
        {COPY.skipToContent}
      </a>

      <header className="bg-aspal text-white">
        <div className="mx-auto flex max-w-[1040px] items-center justify-between px-4 py-3 sm:px-6">
          <span className="inline-flex min-h-[44px] items-center text-lg font-bold">
            {COPY.adminDashboard.headerTitle}
          </span>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-[6px] px-3 text-sm text-white/90 no-underline hover:bg-white/10"
          >
            {COPY.reportForm.backHome}
          </Link>
        </div>
      </header>

      <main
        id="konten-utama"
        className="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center px-4 py-10"
      >
        <section className="w-full space-y-6 rounded-[10px] border border-garis bg-kertas p-6 sm:p-8">
          <div className="space-y-1.5 border-b border-garis pb-4">
            <h1 className="text-2xl font-bold text-aspal">{COPY.adminLogin.pageTitle}</h1>
            <p className="text-sm text-batu">{COPY.adminLogin.subtitle}</p>
          </div>

          <AdminLoginForm action={adminLoginAction} />

          <p className="border-t border-garis pt-4 text-sm text-batu">
            Akses hanya untuk pengelola yang didaftarkan melalui konfigurasi sistem. Pendaftaran
            akun mandiri tidak tersedia.
          </p>
        </section>
      </main>
    </div>
  );
}
