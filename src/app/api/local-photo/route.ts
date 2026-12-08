import fs from "node:fs";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { verifyLocalPhotoQuery } from "@/lib/local/auth";
import { getLocalSigningSecret } from "@/lib/local/config";
import { getPhotosDirPath } from "@/lib/local/store";

export async function GET(request: NextRequest) {
  const photoPath = request.nextUrl.searchParams.get("path") ?? "";
  const expRaw = request.nextUrl.searchParams.get("exp") ?? "";
  const sig = request.nextUrl.searchParams.get("sig") ?? "";

  const exp = Number.parseInt(expRaw, 10);
  const secret = getLocalSigningSecret();

  if (!verifyLocalPhotoQuery(photoPath, exp, sig, secret)) {
    return NextResponse.json({ error: "Akses foto tidak valid atau kadaluarsa." }, { status: 403 });
  }

  const fullPath = path.join(getPhotosDirPath(), path.basename(photoPath));
  if (!fs.existsSync(fullPath)) {
    return NextResponse.json({ error: "Foto tidak ditemukan." }, { status: 404 });
  }

  const buffer = fs.readFileSync(fullPath);
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, max-age=60",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
