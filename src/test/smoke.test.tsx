import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/page";
import { COPY } from "@/lib/copy";

describe("Beranda LaporKota", () => {
  it("merender judul lugas, aksi utama, contoh TrackingSign, dan keterangan prototipe", () => {
    render(<HomePage />);
    const main = screen.getByRole("main");

    expect(within(main).getByRole("heading", { name: COPY.home.heroTitle })).toBeInTheDocument();
    expect(within(main).getByRole("link", { name: COPY.home.primaryAction })).toHaveAttribute(
      "href",
      "/lapor"
    );
    expect(within(main).getByRole("link", { name: COPY.home.secondaryAction })).toHaveAttribute(
      "href",
      "/lacak"
    );
    expect(within(main).getByText(COPY.home.sampleCodeValue)).toBeInTheDocument();
    expect(within(main).getByText(/Lampung-In/)).toBeInTheDocument();
    expect(within(main).getByText(/SP4N-LAPOR! Lampung/)).toBeInTheDocument();
  });
});
