import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { LOCAL_SESSION_COOKIE_NAME, verifyLocalSessionToken } from "../local/auth";
import { getLocalSigningSecret, isSupabaseConfigured } from "../local/config";
import { createServiceClient } from "./service";

export interface AdminSession {
  userId: string;
  email: string;
}

export async function createAuthServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error("Konfigurasi Supabase publik belum lengkap.");
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Dipanggil dari Server Component; proxy menyegarkan cookie sesi.
        }
      },
    },
  });
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isSupabaseConfigured()) {
    try {
      const cookieStore = await cookies();
      const token = cookieStore.get(LOCAL_SESSION_COOKIE_NAME)?.value;
      const verified = verifyLocalSessionToken(token, getLocalSigningSecret());
      if (!verified) return null;
      return {
        userId: verified.userId,
        email: verified.email,
      };
    } catch {
      return null;
    }
  }

  try {
    const authClient = await createAuthServerClient();
    const {
      data: { user },
      error,
    } = await authClient.auth.getUser();

    if (error || !user) {
      return null;
    }

    const serviceClient = createServiceClient();
    const { data: adminRow, error: adminError } = await serviceClient
      .from("admins")
      .select("user_id, role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (adminError || !adminRow) {
      return null;
    }

    return {
      userId: user.id,
      email: user.email ?? "",
    };
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED_ADMIN");
  }
  return session;
}
