import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// Di lingkungan Vitest (jsdom), izinkan import modul server untuk pengujian unit.
// Di Next.js build, `server-only` tetap mencegah modul server terbawa ke client bundle.
vi.mock("server-only", () => ({}));
