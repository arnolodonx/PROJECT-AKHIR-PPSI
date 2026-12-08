import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import {
  AdminReportDetail,
  type AdminReportDetailData,
} from "@/components/admin/AdminReportDetail";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
}));

const sampleReport: AdminReportDetailData = {
  id: "11111111-1111-4111-8111-111111111111",
  title: "Lubang jalan di Jl. Z.A. Pagar Alam",
  category: "JALAN_TROTOAR",
  description: "Lubang cukup dalam di sisi kiri jalan sejak tiga hari yang lalu.",
  kecamatan: "Rajabasa",
  kelurahan: "Rajabasa",
  addressDetail: "Depan minimarket arah Bundaran Hajimena",
  incidentDate: "2026-12-06",
  status: "MENUNGGU",
  photoUrl: null,
  createdAt: "2026-12-07T07:20:00Z",
  updatedAt: "2026-12-07T07:20:00Z",
  history: [
    {
      id: "h-1",
      toStatus: "MENUNGGU",
      note: "Laporan diterima oleh sistem.",
      changedAt: "2026-12-07T07:20:00Z",
    },
  ],
};

describe("Alur admin Fase 5", () => {
  it("AdminLoginForm menyediakan tombol tampilkan kata sandi dan menampilkan error login", async () => {
    const user = userEvent.setup();
    const loginAction = vi.fn().mockResolvedValue({
      error: "Email atau kata sandi salah.",
    });

    render(<AdminLoginForm action={loginAction} />);

    const passwordInput = screen.getByLabelText(/Kata sandi/i) as HTMLInputElement;
    expect(passwordInput.type).toBe("password");

    await user.click(screen.getByRole("button", { name: "Tampilkan" }));
    expect(passwordInput.type).toBe("text");

    await user.type(screen.getByLabelText(/Email/i), "admin@example.com");
    await user.type(passwordInput, "salah");
    await user.click(screen.getByRole("button", { name: "Masuk" }));

    expect(await screen.findByText("Email atau kata sandi salah.")).toBeInTheDocument();
  });

  it("AdminReportDetail hanya menampilkan transisi valid dan menolak DITOLAK tanpa alasan", async () => {
    const user = userEvent.setup();
    const updateAction = vi.fn().mockResolvedValue({
      status: "success" as const,
      newStatus: "DITINJAU" as const,
      message: "Status diubah ke Ditinjau",
    });

    render(<AdminReportDetail report={sampleReport} onUpdateStatus={updateAction} />);

    // Dari MENUNGGU hanya boleh DITINJAU atau DITOLAK
    expect(screen.getByRole("button", { name: "Tandai ditinjau" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tolak laporan" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Mulai proses" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tandai selesai" })).not.toBeInTheDocument();

    // Mencoba DITOLAK tanpa alasan -> ditolak di UI tanpa memanggil action
    await user.click(screen.getByRole("button", { name: "Tolak laporan" }));
    expect(await screen.findByText(/Alasan wajib diisi/i)).toBeInTheDocument();
    expect(updateAction).not.toHaveBeenCalled();

    // Mengklik Tandai ditinjau -> langsung simpan dan tampilkan toast
    await user.click(screen.getByRole("button", { name: "Tandai ditinjau" }));
    await waitFor(() => {
      expect(updateAction).toHaveBeenCalledWith({
        reportId: sampleReport.id,
        newStatus: "DITINJAU",
        note: "",
      });
    });
    expect(await screen.findByRole("status")).toHaveTextContent("Status diubah ke Ditinjau");
  });

  it("AdminReportDetail meminta konfirmasi Dialog untuk status terminal SELESAI", async () => {
    const user = userEvent.setup();
    const updateAction = vi.fn().mockResolvedValue({
      status: "success" as const,
      newStatus: "SELESAI" as const,
      message: "Status diubah ke Selesai",
    });

    render(
      <AdminReportDetail
        report={{ ...sampleReport, status: "DIPROSES" }}
        onUpdateStatus={updateAction}
      />
    );

    const noteArea = screen.getByLabelText(/Catatan tindak lanjut/i);
    await user.type(noteArea, "Lubang jalan sudah ditambal dengan aspal baru.");
    await user.click(screen.getByRole("button", { name: "Tandai selesai" }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(updateAction).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Simpan status" }));
    await waitFor(() => {
      expect(updateAction).toHaveBeenCalledWith({
        reportId: sampleReport.id,
        newStatus: "SELESAI",
        note: "Lubang jalan sudah ditambal dengan aspal baru.",
      });
    });
  });

  it("AdminReportDetail tidak menampilkan kontrol ubah status pada status terminal", () => {
    render(
      <AdminReportDetail report={{ ...sampleReport, status: "SELESAI" }} onUpdateStatus={vi.fn()} />
    );

    expect(screen.getByText(/berstatus akhir/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tandai ditinjau" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Mulai proses" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tandai selesai" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tolak laporan" })).not.toBeInTheDocument();
  });

  it("AdminDashboardClient menampilkan EmptyState ketika daftar laporan kosong", () => {
    render(
      <AdminDashboardClient
        items={[]}
        totalCount={0}
        page={1}
        totalPages={1}
        selectedReport={null}
        filters={{ status: "DIPROSES", category: "ALL", q: "" }}
        onUpdateStatus={vi.fn()}
      />
    );

    expect(screen.getByText("Belum ada laporan dengan filter ini")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hapus filter" })).toBeInTheDocument();
  });
});
