import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Timeline } from "@/components/ui/Timeline";
import { Toast } from "@/components/ui/Toast";
import { TrackingSign } from "@/components/ui/TrackingSign";
import { REPORT_STATUSES, STATUS_LABELS } from "@/lib/status";

describe("Komponen dasar Fase 3", () => {
  it("StatusBadge menampilkan label teks dan ikon untuk setiap status", () => {
    render(
      <div>
        {REPORT_STATUSES.map((status) => (
          <StatusBadge key={status} status={status} />
        ))}
      </div>
    );

    for (const status of REPORT_STATUSES) {
      expect(screen.getByText(STATUS_LABELS[status])).toBeInTheDocument();
    }
  });

  it("TrackingSign menampilkan label dan kode pelacakan", () => {
    render(<TrackingSign label="Contoh kode" code="LK-7K3M-9P2R-4W8N" size="sm" />);
    expect(screen.getByText("Contoh kode")).toBeInTheDocument();
    expect(screen.getByText("LK-7K3M-9P2R-4W8N")).toBeInTheDocument();
  });

  it("Button mendukung keadaan disabled saat loading", () => {
    render(
      <Button type="submit" isLoading loadingText="Mengirim…">
        Kirim laporan
      </Button>
    );
    const button = screen.getByRole("button", { name: "Mengirim…" });
    expect(button).toBeDisabled();
  });

  it("Field menghubungkan label, input, dan pesan error via aria-describedby", () => {
    render(
      <Field id="judul" label="Judul laporan" error="Judul laporan minimal 5 karakter.">
        {({ inputProps }) => <input type="text" {...inputProps} />}
      </Field>
    );
    const input = screen.getByLabelText("Judul laporan");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const describedBy = input.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    expect(screen.getByText("Judul laporan minimal 5 karakter.")).toHaveAttribute(
      "id",
      describedBy ?? ""
    );
  });

  it("Timeline menampilkan entri riwayat status beserta tahap berikutnya yang mungkin", () => {
    render(
      <Timeline
        currentStatus="DITINJAU"
        items={[
          {
            id: "1",
            toStatus: "MENUNGGU",
            note: "Laporan diterima.",
            changedAt: "2026-12-07T07:20:00Z",
          },
          {
            id: "2",
            toStatus: "DITINJAU",
            note: "Sedang diverifikasi oleh admin.",
            changedAt: "2026-12-07T09:00:00Z",
          },
        ]}
      />
    );

    expect(screen.getByText("Laporan diterima.")).toBeInTheDocument();
    expect(screen.getByText("Sedang diverifikasi oleh admin.")).toBeInTheDocument();
    expect(screen.getByText(/Diproses/)).toBeInTheDocument();
    expect(screen.getByText(/Tidak dapat ditindaklanjuti/)).toBeInTheDocument();
  });

  it("EmptyState menampilkan pesan kosong dan tombol hapus filter", async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();
    render(
      <EmptyState
        title="Belum ada laporan dengan filter ini"
        description="Ubah filter untuk melihat laporan lain."
        actionLabel="Hapus filter"
        onAction={onReset}
      />
    );

    await user.click(screen.getByRole("button", { name: "Hapus filter" }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("Dialog konfirmasi memanggil onConfirm atau onCancel", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <Dialog
        open
        title="Konfirmasi penutupan laporan"
        description="Status akhir bersifat permanen."
        confirmLabel="Simpan status"
        cancelLabel="Batal"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Simpan status" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.keyboard("{Escape}");
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("Toast menampilkan notifikasi dan bisa ditutup", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Toast message="Status diubah ke Diproses" variant="success" onClose={onClose} />);

    expect(screen.getByRole("status")).toHaveTextContent("Status diubah ke Diproses");
    await user.click(screen.getByRole("button", { name: "Tutup notifikasi" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
