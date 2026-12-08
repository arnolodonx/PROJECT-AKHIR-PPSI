import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { LOCAL_SESSION_COOKIE_NAME, verifyLocalSessionToken } from "./lib/local/auth";
import { getLocalSigningSecret, isSupabaseConfigured } from "./lib/local/config";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  // Mode pembelajaran lokal (tanpa Supabase/Docker)
  if (!isSupabaseConfigured()) {
    const token = request.cookies.get(LOCAL_SESSION_COOKIE_NAME)?.value;
    const isAdminLocal = Boolean(verifyLocalSessionToken(token, getLocalSigningSecret()));

    if (pathname === "/admin/masuk") {
      if (isAdminLocal) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      return NextResponse.next();
    }

    if (!isAdminLocal) {
      return NextResponse.redirect(new URL("/admin/masuk", request.url));
    }

    return NextResponse.next();
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdminUser = false;
  if (user) {
    const { data: adminRow } = await supabase
      .from("admins")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();
    isAdminUser = Boolean(adminRow);
  }

  if (pathname === "/admin/masuk") {
    if (isAdminUser) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return response;
  }

  if (!isAdminUser) {
    return NextResponse.redirect(new URL("/admin/masuk", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
