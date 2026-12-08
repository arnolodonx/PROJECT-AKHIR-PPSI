import "server-only";
import sharp from "sharp";
import { detectImageTypeFromMagicBytes, MAX_PHOTO_BYTES } from "./photo";

export interface ProcessedPhoto {
  buffer: Buffer;
  mimeType: "image/webp";
  extension: "webp";
  sizeBytes: number;
}

export class PhotoValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PhotoValidationError";
  }
}

/**
 * Memvalidasi magic bytes, batas ukuran 2 MB, lalu memproses ulang gambar:
 * - orientasi otomatis sesuai EXIF sebelum menghapus metadata
 * - resize sisi terpanjang maksimal 1600 px
 * - konversi ke WebP
 * - hapus seluruh metadata EXIF/GPS (default sharp tanpa keepMetadata)
 */
export async function processUploadedPhoto(inputBuffer: Buffer): Promise<ProcessedPhoto> {
  if (inputBuffer.byteLength === 0) {
    throw new PhotoValidationError("File foto kosong. Pilih gambar lain.");
  }

  if (inputBuffer.byteLength > MAX_PHOTO_BYTES) {
    throw new PhotoValidationError("Ukuran foto maksimal 2 MB. Perkecil foto lalu coba lagi.");
  }

  const detected = detectImageTypeFromMagicBytes(inputBuffer);
  if (!detected) {
    throw new PhotoValidationError(
      "Format foto tidak didukung. Unggah gambar JPEG, PNG, atau WebP yang valid."
    );
  }

  try {
    const processed = await sharp(inputBuffer, { failOn: "error" })
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer();

    return {
      buffer: processed,
      mimeType: "image/webp",
      extension: "webp",
      sizeBytes: processed.byteLength,
    };
  } catch {
    throw new PhotoValidationError(
      "File gambar rusak atau tidak dapat dibaca. Pilih foto lain dalam format JPEG, PNG, atau WebP."
    );
  }
}
