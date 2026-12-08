"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COPY } from "@/lib/copy";
import {
  createLocalSessionToken,
  LOCAL_SESSION_COOKIE_NAME,
  verifyLocalAdminPassword,
} from "@/lib/local/auth";
import { getLocalSigningSecret, isSupabaseConfigured } from "@/lib/local/config";
import { changeReportStatusLocal } from "@/lib/local/store";
import { canTransition, STATUS_LABELS, type ReportStatus } from "@/lib/status";
import { createAuthServerClient, requireAdminSession } from "@/lib/supabase/auth-server";
import { createServiceClient } from "@/lib/supabase/service";
import type { ReportRow } from "@/lib/supabase/types";
import { adminLoginSchema, statusUpdateSchema } from "@/lib/validation";

export interface AdminLoginResult {
  error?: string;
}

export async function adminLoginAction(formData: FormData): Promise<AdminLoginResult> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const parsed = adminLoginSchema.safeParse({ email, password });
  if (!parsed.success) {
    return { error: COPY.adminLogin.invalidCredentials };
  }

  // Mode pembelajaran lokal (tanpa Supabase/Docker)
  if (!isSupabaseConfigured()) {
    if (!verifyLocalAdminPassword(parsed.data.email, parsed.data.password)) {
      return { error: COPY.adminLogin.invalidCredentials };
    }

    const token = createLocalSessionToken(parsed.data.email.toLowerCase(), getLocalSigningSecret());
    const cookieStore = await cookies();
    cookieStore.set(LOCAL_SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 8 * 60 * 60,
    });

    redirect("/admin");
  }

  let loginSucceeded = false;

  try {
    const authClient = await createAuthServerClient();
    const { data, error } = await authClient.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return { error: COPY.adminLogin.invalidCredentials };
    }

    const serviceClient = createServiceClient();
    const { data: adminRow, error: adminError } = await serviceClient
      .from("admins")
      .select("user_id")
      .eq("user_id", data.user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (adminError || !adminRow) {
      await authClient.auth.signOut();
      return { error: COPY.adminLogin.invalidCredentials };
    }

    loginSucceeded = true;
  } catch (error) {
    console.error("[adminLoginAction] Kesalahan autentikasi:", {
      message: error instanceof Error ? error.message : "Unknown error",
    });
    return { error: COPY.adminLogin.systemError };
  }

  if (loginSucceeded) {
    redirect("/admin");
  }

  return { error: COPY.adminLogin.invalidCredentials };
}

export async function adminLogoutAction(): Promise<void> {
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    cookieStore.delete(LOCAL_SESSION_COOKIE_NAME);
    redirect("/admin/masuk");
  }

  const authClient = await createAuthServerClient();
  await authClient.auth.signOut();
  redirect("/admin/masuk");
}

export type UpdateStatusResult =
  | { status: "unauthorized"; error: string }
  | { status: "validation_error"; error: string }
  | { status: "error"; error: string }
  | { status: "success"; newStatus: ReportStatus; message: string };

export async function updateReportStatusAction(input: {
  reportId: string;
  newStatus: ReportStatus;
  note: string;
}): Promise<UpdateStatusResult> {
  let adminSession;
  try {
    adminSession = await requireAdminSession();
  } catch {
    return {
      status: "unauthorized",
      error: "Akses ditolak. Masuk sebagai admin terlebih dahulu.",
    };
  }

  const parsed = statusUpdateSchema.safeParse(input);
  if (!parsed.success) {
    const firstMessage = parsed.error.issues[0]?.message ?? "Input perubahan status tidak valid.";
    return {
      status: "validation_error",
      error: firstMessage,
    };
  }

  // Mode pembelajaran lokal
  if (!isSupabaseConfigured()) {
    const localResult = changeReportStatusLocal({
      reportId: parsed.data.reportId,
      newStatus: parsed.data.newStatus,
      note: parsed.data.note,
      adminId: adminSession.userId,
    });

    if (!localResult.ok) {
      return {
        status: "validation_error",
        error: localResult.error,
      };
    }

    revalidatePath("/admin");
    revalidatePath(`/admin/laporan/${parsed.data.reportId}`);

    return {
      status: "success",
      newStatus: parsed.data.newStatus,
      message: `Status diubah ke ${STATUS_LABELS[parsed.data.newStatus]}`,
    };
  }

  try {
    const serviceClient = createServiceClient();

    const { data: currentReport, error: fetchError } = await serviceClient
      .from("reports")
      .select("id, status")
      .eq("id", parsed.data.reportId)
      .maybeSingle();

    if (fetchError) {
      throw new Error(fetchError.message);
    }

    if (!currentReport) {
      return {
        status: "error",
        error: "Laporan tidak ditemukan.",
      };
    }

    const typedReport = currentReport as Pick<ReportRow, "id" | "status">;

    if (!canTransition(typedReport.status, parsed.data.newStatus)) {
      return {
        status: "validation_error",
        error: "Perubahan status tidak diizinkan dari status laporan saat ini.",
      };
    }

    const { error: rpcError } = await serviceClient.rpc("change_report_status", {
      report_id: parsed.data.reportId,
      new_status: parsed.data.newStatus,
      note: parsed.data.note,
      admin_id: adminSession.userId,
    });

    if (rpcError) {
      return {
        status: "validation_error",
        error: rpcError.message,
      };
    }

    revalidatePath("/admin");
    revalidatePath(`/admin/laporan/${parsed.data.reportId}`);

    return {
      status: "success",
      newStatus: parsed.data.newStatus,
      message: `Status diubah ke ${STATUS_LABELS[parsed.data.newStatus]}`,
    };
  } catch (error) {
    console.error("[updateReportStatusAction] Gagal memperbarui status:", {
      message: error instanceof Error ? error.message : "Unknown error",
    });
    return {
      status: "error",
      error: "Perubahan status gagal disimpan karena gangguan sistem.",
    };
  }
}
