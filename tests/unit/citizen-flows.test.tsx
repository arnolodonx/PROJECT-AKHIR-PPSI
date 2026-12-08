import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ConfirmationView } from "@/components/lapor/ConfirmationView";
import { ReportForm } from "@/components/lapor/ReportForm";
import { TrackReportView } from "@/components/lacak/TrackReportView";

describe("Alur warga Fase 4 — ReportForm, ConfirmationView, TrackReportView", () => {
  it("ReportForm menampilkan ringkasan error dan error per field ketika disubmit kosong tanpa menghilangkan isian", async () => {
    const user = userEvent.setup();
    const mockAction = vi.fn();

    render(<ReportForm action={mockAction} />);

    // Isi judul saja agar kita bisa pastikan isian tidak hilang saat validasi gagal
    const titleInput = screen.getByLabelText(/Judul laporan/i);
    await user.type(titleInput, "Lampu padam di jalan");

    await user.click(screen.getByRole("button", { name: "Kirim laporan" }));

    expect(screen.getByText("Periksa kembali isian berikut:")).toBeInTheDocument();
    expect(
      screen.getByText(/Deskripsi minimal 20 karakter/i, { selector: "p" })
    ).toBeInTheDocument();
    expect(titleInput).toHaveValue("Lampu padam di jalan");
    expect(mockAction).not.toHaveBeenCalled();
  });

  it("ReportForm menonaktifkan tombol kirim dan mengubah label saat proses pengiriman", async () => {
    const user = userEvent.setup();
    let resolveSubmit: ((val: { status: "idle" }) => void) | undefined;
    const pendingAction = vi.fn(
      () =>
        new Promise<{ status: "idle" }>((resolve) => {
          resolveSubmit = resolve;
        })
    );

    render(<ReportForm action={pendingAction} />);

    await user.click(screen.getByRole("radio", { name: /Jalan dan trotoar/i }));
    await user.type(screen.getByLabelText(/Judul laporan/i), "Lubang jalan di Rajabasa");
    await user.type(
      screen.getByLabelText(/Deskripsi kondisi/i),
      "Lubang cukup dalam di sisi kiri jalan sejak tiga hari yang lalu."
    );
    await user.selectOptions(screen.getByLabelText(/Kecamatan/i), "Rajabasa");
    await user.type(
      screen.getByLabelText(/Detail lokasi atau patokan/i),
      "Depan minimarket Jl. Z.A. Pagar Alam"
    );

    await user.click(screen.getByRole("button", { name: "Kirim laporan" }));

    await waitFor(() => {
      const btn = screen.getByRole("button", { name: "Mengirim…" });
      expect(btn).toBeDisabled();
    });

    await act(async () => {
      resolveSubmit?.({ status: "idle" });
    });
  });

  it("ConfirmationView menampilkan TrackingSign dan tombol Salin kode berubah menjadi Tersalin", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<ConfirmationView trackingCode="LK-7K3M-9P2R-4W8N" />);

    expect(screen.getByRole("heading", { name: "Laporan terkirim" })).toBeInTheDocument();
    expect(screen.getByTestId("tracking-code-value")).toHaveTextContent("LK-7K3M-9P2R-4W8N");

    await user.click(screen.getByRole("button", { name: "Salin kode" }));
    expect(writeText).toHaveBeenCalledWith("LK-7K3M-9P2R-4W8N");
    expect(screen.getByRole("button", { name: "Tersalin" })).toBeInTheDocument();
  });

  it("TrackReportView memformat kode otomatis saat mengetik dan menampilkan pesan umum saat kode tidak ditemukan", async () => {
    const user = userEvent.setup();
    const notFoundAction = vi.fn().mockResolvedValue({
      status: "not_found" as const,
      error: "Kode tidak ditemukan. Periksa kembali kode Anda.",
    });

    render(<TrackReportView action={notFoundAction} />);

    const input = screen.getByLabelText(/Kode pelacakan/i);
    await user.type(input, "lk7k3m9p2r4w8n");
    expect(input).toHaveValue("LK-7K3M-9P2R-4W8N");

    await user.click(screen.getByRole("button", { name: "Lacak laporan" }));
    expect(
      await screen.findByText("Kode tidak ditemukan. Periksa kembali kode Anda.")
    ).toBeInTheDocument();
  });
});
