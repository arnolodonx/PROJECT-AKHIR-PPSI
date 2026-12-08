import "server-only";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const LOCAL_DIR = path.resolve(process.cwd(), ".laporkota-local");

let cachedSecret: string | null = null;

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";

  if (!url || !anon || !service) return false;
  if (anon.includes("your-anon-key") || service.includes("your-service-role")) return false;
  return url.startsWith("http://") || url.startsWith("https://");
}

export function getLocalDataDir(): string {
  fs.mkdirSync(LOCAL_DIR, { recursive: true });
  return LOCAL_DIR;
}

export function getLocalSigningSecret(): string {
  const envSecret = process.env.LOCAL_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }

  if (cachedSecret) {
    return cachedSecret;
  }

  const dir = getLocalDataDir();
  const target = path.join(dir, ".session-secret");

  if (fs.existsSync(target)) {
    const existing = fs.readFileSync(target, "utf8").trim();
    if (existing.length >= 32) {
      cachedSecret = existing;
      return existing;
    }
  }

  const generated = crypto.randomBytes(32).toString("hex");
  fs.writeFileSync(target, generated, "utf8");
  cachedSecret = generated;
  return generated;
}
