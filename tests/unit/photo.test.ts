import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { detectImageTypeFromMagicBytes, MAX_PHOTO_BYTES } from "@/lib/photo";
import { processUploadedPhoto } from "@/lib/photo-server";

describe("lib/photo — validasi magic bytes dan pemrosesan sharp", () => {
  it("mendeteksi magic bytes JPEG, PNG, WebP dan menolak file non-gambar", () => {
    const jpegHeader = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    const webpHeader = Buffer.from("RIFF\x24\x00\x00\x00WEBPVP8 ", "latin1");
    const fakeJpg = Buffer.from("%PDF-1.4 fake image content");

    expect(detectImageTypeFromMagicBytes(jpegHeader)).toBe("jpeg");
    expect(detectImageTypeFromMagicBytes(pngHeader)).toBe("png");
    expect(detectImageTypeFromMagicBytes(webpHeader)).toBe("webp");
    expect(detectImageTypeFromMagicBytes(fakeJpg)).toBeNull();
  });

  it("menolak file melebihi batas 2 MB dan file non-gambar palsu", async () => {
    const oversized = Buffer.alloc(MAX_PHOTO_BYTES + 10, 0xff);
    oversized[0] = 0xff;
    oversized[1] = 0xd8;
    oversized[2] = 0xff;

    await expect(processUploadedPhoto(oversized)).rejects.toThrow(/2 MB/i);

    const textDisguisedAsJpg = Buffer.from("Ini bukan file gambar meskipun berekstensi .jpg");
    await expect(processUploadedPhoto(textDisguisedAsJpg)).rejects.toThrow(/format/i);
  });

  it("mengubah ukuran maksimal 1600px, mengonversi ke WebP, dan menghapus metadata EXIF", async () => {
    // Buat PNG 2000x1000 dengan metadata EXIF sederhana lewat sharp
    const sourceBuffer = await sharp({
      create: {
        width: 2000,
        height: 1000,
        channels: 3,
        background: { r: 11, g: 107, b: 77 },
      },
    })
      .withExif({ IFD0: { Make: "TestCamera", Software: "SecretGPS" } })
      .jpeg()
      .toBuffer();

    const processed = await processUploadedPhoto(sourceBuffer);
    expect(processed.mimeType).toBe("image/webp");
    expect(processed.extension).toBe("webp");

    const metadata = await sharp(processed.buffer).metadata();
    expect(metadata.format).toBe("webp");
    expect(metadata.width).toBe(1600);
    expect(metadata.height).toBe(800);
    expect(metadata.exif).toBeUndefined();
  });
});
