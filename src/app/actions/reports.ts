"use server";

import { COPY } from "@/lib/copy";
import { isSupabaseConfigured } from "@/lib/local/config";
import {
  createReportLocal,
  removeLocalPhotoSilently,
  saveLocalPhoto,
  trackReportByHashLocal,
} from "@/lib/local/store";
import { PhotoValidationError, processUploadedPhoto } from "@/lib/photo-server";
import {
  createServiceClient,
  createSignedPhotoUrl,
  removePhotoSilently,
  uploadProcessedPhoto,
} from "@/lib/supabase/service";
import type { PublicTrackedReport, ReportRow, StatusHistoryRow } from "@/lib/supabase/types";
import { generateTrackingCode, hashTrackingCode } from "@/lib/tracking-code-server";
import { reportSubmissionSchema, trackingLookupSchema } from "@/lib/validation";

export type SubmitReportField =
  | "category"
  | "title"
  | "description"
  | "kecamatan"
  | "kelurahan"
  | "address_detail"
  | "incident_date"
  | "photo";

export type SubmitReportResult =
  | { status: "idle" }
  | {
      status: "validation_error";
      fieldErrors: Partial<Record<SubmitReportField, string>>;
      formError?: string;
    }
  | {
      status: "error";
      formError: string;
    }
  | {
      status: "success";
      trackingCode: string;
    };

export async function submitReportAction(formData: FormData): Promise<SubmitReportResult> {
  const rawPayload = {
    category: String(formData.get("category") ?? ""),
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    kecamatan: String(formData.get("kecamatan") ?? ""),
    kelurahan: String(formData.get("kelurahan") ?? ""),
    address_detail: String(formData.get("address_detail") ?? ""),
    incident_date: String(formData.get("incident_date") ?? ""),
    website: String(formData.get("website") ?? ""),
  };

  // Honeypot check: tolak diam-diam bila terisi oleh bot
  if (rawPayload.website.trim().length > 0) {
    return {
      status: "error",
      formError: COPY.reportForm.serverError,
    };
  }

  const parsed = reportSubmissionSchema.safeParse(rawPayload);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<SubmitReportField, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as SubmitReportField | undefined;
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      status: "validation_error",
      fieldErrors,
    };
  }

  // Validasi dan proses foto di server bila diunggah
  let processedPhotoBuffer: Buffer | null = null;
  const photoEntry = formData.get("photo");
  if (
    photoEntry &&
    typeof photoEntry === "object" &&
    "size" in photoEntry &&
    typeof photoEntry.size === "number" &&
    photoEntry.size > 0 &&
    "arrayBuffer" in photoEntry &&
    typeof photoEntry.arrayBuffer === "function"
  ) {
    try {
      const arrayBuffer = await photoEntry.arrayBuffer();
      const processed = await processUploadedPhoto(Buffer.from(arrayBuffer));
      processedPhotoBuffer = processed.buffer;
    } catch (error) {
      const message =
        error instanceof PhotoValidationError
          ? error.message
          : "Foto tidak dapat diproses. Pastikan file berupa JPEG, PNG, atau WebP maksimal 2 MB.";
      return {
        status: "validation_error",
        fieldErrors: { photo: message },
      };
    }
  }

  // Mode pembelajaran lokal (tanpa Supabase/Docker)
  if (!isSupabaseConfigured()) {
    let savedLocalPhoto: string | null = null;
    try {
      if (processedPhotoBuffer) {
        savedLocalPhoto = saveLocalPhoto(processedPhotoBuffer);
      }

      const trackingCode = generateTrackingCode();
      const trackingCodeHash = hashTrackingCode(trackingCode);

      createReportLocal({
        trackingCodeHash,
        title: parsed.data.title,
        category: parsed.data.category,
        description: parsed.data.description,
        kecamatan: parsed.data.kecamatan,
        kelurahan: parsed.data.kelurahan || null,
        addressDetail: parsed.data.address_detail,
        incidentDate: parsed.data.incident_date || null,
        photoPath: savedLocalPhoto,
      });

      return {
        status: "success",
        trackingCode,
      };
    } catch (error) {
      removeLocalPhotoSilently(savedLocalPhoto);
      console.error("[submitReportAction] Gagal menyimpan laporan lokal:", {
        message: error instanceof Error ? error.message : "Unknown error",
      });
      return {
        status: "error",
        formError: COPY.reportForm.serverError,
      };
    }
  }

  let uploadedPhotoPath: string | null = null;
  let supabase;

  try {
    supabase = createServiceClient();

    if (processedPhotoBuffer) {
      uploadedPhotoPath = await uploadProcessedPhoto(supabase, processedPhotoBuffer);
    }

    const trackingCode = generateTrackingCode();
    const trackingCodeHash = hashTrackingCode(trackingCode);

    const { error: rpcError } = await supabase.rpc("create_report_with_history", {
      p_tracking_code_hash: trackingCodeHash,
      p_title: parsed.data.title,
      p_category: parsed.data.category,
      p_description: parsed.data.description,
      p_kecamatan: parsed.data.kecamatan,
      p_kelurahan: parsed.data.kelurahan || null,
      p_address_detail: parsed.data.address_detail,
      p_incident_date: parsed.data.incident_date || null,
      p_photo_path: uploadedPhotoPath,
    });

    if (rpcError) {
      throw new Error(rpcError.message);
    }

    return {
      status: "success",
      trackingCode,
    };
  } catch (error) {
    if (supabase && uploadedPhotoPath) {
      await removePhotoSilently(supabase, uploadedPhotoPath);
    }
    console.error("[submitReportAction] Gagal menyimpan laporan:", {
      message: error instanceof Error ? error.message : "Unknown error",
    });
    return {
      status: "error",
      formError: COPY.reportForm.serverError,
    };
  }
}

export type TrackReportResult =
  | { status: "idle" }
  | { status: "not_found"; error: string }
  | { status: "error"; error: string }
  | { status: "found"; report: PublicTrackedReport };

export async function trackReportAction(formData: FormData): Promise<TrackReportResult> {
  const rawCode = String(formData.get("code") ?? "");
  const parsed = trackingLookupSchema.safeParse({ code: rawCode });

  if (!parsed.success) {
    return {
      status: "not_found",
      error: COPY.track.notFoundError,
    };
  }

  const codeHash = hashTrackingCode(parsed.data.code);

  if (!isSupabaseConfigured()) {
    try {
      const localReport = trackReportByHashLocal(codeHash);
      if (!localReport) {
        return {
          status: "not_found",
          error: COPY.track.notFoundError,
        };
      }
      return {
        status: "found",
        report: localReport,
      };
    } catch (error) {
      console.error("[trackReportAction] Gagal melacak laporan lokal:", {
        message: error instanceof Error ? error.message : "Unknown error",
      });
      return {
        status: "error",
        error: COPY.track.systemError,
      };
    }
  }

  try {
    const supabase = createServiceClient();

    const { data: reportData, error: reportError } = await supabase
      .from("reports")
      .select(
        "id, title, category, description, kecamatan, kelurahan, address_detail, incident_date, photo_path, status, created_at, updated_at"
      )
      .eq("tracking_code_hash", codeHash)
      .maybeSingle();

    if (reportError) {
      throw new Error(reportError.message);
    }

    if (!reportData) {
      return {
        status: "not_found",
        error: COPY.track.notFoundError,
      };
    }

    const report = reportData as Omit<ReportRow, "tracking_code_hash">;

    const { data: historyData, error: historyError } = await supabase
      .from("status_history")
      .select("id, to_status, note, changed_at")
      .eq("report_id", report.id)
      .order("changed_at", { ascending: true });

    if (historyError) {
      throw new Error(historyError.message);
    }

    const historyRows = (historyData ?? []) as Pick<
      StatusHistoryRow,
      "id" | "to_status" | "note" | "changed_at"
    >[];

    const photoUrl = await createSignedPhotoUrl(supabase, report.photo_path);

    return {
      status: "found",
      report: {
        title: report.title,
        category: report.category,
        description: report.description,
        kecamatan: report.kecamatan,
        kelurahan: report.kelurahan,
        addressDetail: report.address_detail,
        incidentDate: report.incident_date,
        status: report.status,
        photoUrl,
        createdAt: report.created_at,
        updatedAt: report.updated_at,
        history: historyRows.map((row) => ({
          id: row.id,
          toStatus: row.to_status,
          note: row.note,
          changedAt: row.changed_at,
        })),
      },
    };
  } catch (error) {
    console.error("[trackReportAction] Gagal melacak laporan:", {
      message: error instanceof Error ? error.message : "Unknown error",
    });
    return {
      status: "error",
      error: COPY.track.systemError,
    };
  }
}
