import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { adminLoginAction } from "@/app/actions/admin";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { COPY } from "@/lib/copy";
import { getLocalAdminCredentials } from "@/lib/local/auth";
import { isSupabaseConfigured } from "@/lib/local/config";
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

  const isLocalMode = !isSupabaseConfigured();
  const localCreds = isLocalMode ? getLocalAdminCredentials() : null;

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

          {localCreds ? (
            <div className="space-y-1 rounded-[6px] border border-garis bg-permukaan p-3.5 text-sm text-aspal">
              <p className="font-semibold">Mode pembelajaran lokal aktif</p>
              <p className="text-batu">Gunakan akun demo untuk mencoba dashboard:</p>
              <p className="font-mono text-xs text-aspal">
                Email: {localCreds.email}
                <br />
                Kata sandi: {localCreds.password}
              </p>
            </div>
          ) : null}

          <AdminLoginForm action={adminLoginAction} />

          <p className="border-t border-garis pt-4 text-sm text-batu">
            Akses hanya untuk pengelola yang terdaftar. Pendaftaran akun mandiri dinonaktifkan.
          </p>
        </section>
      </main>
    </div>
  );
}
