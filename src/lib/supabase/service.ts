import "server-only";
import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const REPORT_PHOTOS_BUCKET = "report-photos";
export const SIGNED_URL_TTL_SECONDS = 600; // 10 menit

export function createServiceClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error("Konfigurasi Supabase server belum lengkap.");
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function uploadProcessedPhoto(
  supabase: SupabaseClient,
  buffer: Buffer
): Promise<string> {
  const objectPath = `${crypto.randomUUID()}.webp`;

  const { error } = await supabase.storage.from(REPORT_PHOTOS_BUCKET).upload(objectPath, buffer, {
    contentType: "image/webp",
    upsert: false,
  });

  if (error) {
    throw new Error(`Gagal mengunggah foto ke penyimpanan: ${error.message}`);
  }

  return objectPath;
}

export async function removePhotoSilently(
  supabase: SupabaseClient,
  objectPath: string | null
): Promise<void> {
  if (!objectPath) return;
  try {
    await supabase.storage.from(REPORT_PHOTOS_BUCKET).remove([objectPath]);
  } catch {
    // Abaikan kegagalan pembersihan agar error utama tetap dikembalikan
  }
}

export async function createSignedPhotoUrl(
  supabase: SupabaseClient,
  photoPath: string | null
): Promise<string | null> {
  if (!photoPath) return null;

  const { data, error } = await supabase.storage
    .from(REPORT_PHOTOS_BUCKET)
    .createSignedUrl(photoPath, SIGNED_URL_TTL_SECONDS);

  if (error || !data?.signedUrl) {
    return null;
  }

  return data.signedUrl;
}
