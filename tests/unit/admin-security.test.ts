import { describe, expect, it, vi } from "vitest";
import { updateReportStatusAction } from "@/app/actions/admin";

vi.mock("@/lib/supabase/auth-server", () => ({
  createAuthServerClient: vi.fn(),
  getAdminSession: vi.fn().mockResolvedValue(null),
  requireAdminSession: vi.fn().mockRejectedValue(new Error("UNAUTHORIZED_ADMIN")),
}));

describe("Keamanan Server Action admin Fase 5", () => {
  it("menolak updateReportStatusAction saat dipanggil tanpa sesi admin", async () => {
    const result = await updateReportStatusAction({
      reportId: "11111111-1111-4111-8111-111111111111",
      newStatus: "DITINJAU",
      note: "Mencoba ubah tanpa login",
    });

    expect(result.status).toBe("unauthorized");
  });
});
