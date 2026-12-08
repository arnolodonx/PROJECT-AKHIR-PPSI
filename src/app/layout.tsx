import type { Metadata } from "next";
import { Overpass_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const overpassMono = Overpass_Mono({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-overpass-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LaporKota — Pelaporan Fasilitas Publik Bandar Lampung",
  description:
    "Prototipe layanan publik untuk melaporkan masalah jalan, lampu jalan, drainase, dan fasilitas umum di Bandar Lampung.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} ${overpassMono.variable}`}>
      <body className="min-h-screen bg-permukaan text-aspal antialiased">{children}</body>
    </html>
  );
}
