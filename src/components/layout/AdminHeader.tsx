import { LogOut } from "lucide-react";
import Link from "next/link";
import { adminLogoutAction } from "@/app/actions/admin";
import { COPY } from "@/lib/copy";

interface AdminHeaderProps {
  adminEmail?: string;
}

export function AdminHeader({ adminEmail }: AdminHeaderProps) {
  return (
    <>
      <a href="#konten-utama" className="skip-link">
        {COPY.skipToContent}
      </a>
      <header className="bg-aspal text-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex min-h-[44px] items-center rounded-[6px] px-1 text-lg font-bold text-white no-underline"
            >
              <span>{COPY.adminDashboard.headerTitle}</span>
            </Link>
            {adminEmail ? (
              <span className="hidden text-sm text-white/80 sm:inline">{adminEmail}</span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-[6px] px-3 text-sm text-white/90 no-underline hover:bg-white/10"
            >
              Situs warga
            </Link>
            <form action={adminLogoutAction}>
              <button
                type="submit"
                className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-2 rounded-[6px] border border-white/25 px-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                <LogOut size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>{COPY.adminDashboard.logoutButton}</span>
              </button>
            </form>
          </div>
        </div>
      </header>
    </>
  );
}
