import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] AUTHENTICATION & ROUTE PROTECTION MIDDLEWARE
 * ============================================================================
 * Melindungi seluruh halaman operasional Satpol PP:
 * - Halaman Dashboard (/), Laporan (/laporan/*), Jadwal (/jadwal), dsb.
 * - Jika pengguna BELUM LOGIN, otomatis dialihkan (redirect) ke /login
 * - Jika pengguna SUDAH LOGIN dan membuka /login, dialihkan ke /
 * - Didesain non-blocking dan instan untuk performa browser Safari/Chrome.
 */
export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }
  const isLoginPage = pathname.startsWith("/login");
  const isAuthCallback = pathname.startsWith("/auth");

  // 1. Cek keberadaan cookie otorisasi cepat
  const authCookie = request.cookies.get("satpolpp_auth")?.value;
  let isAuthenticated = Boolean(authCookie);

  let supabaseResponse = NextResponse.next({
    request,
  });

  // 2. Jika belum ada cookie otorisasi cepat, validasi sesi Supabase
  if (!isAuthenticated) {
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://demo-satpolpp.supabase.co";
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy";

      const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            supabaseResponse = NextResponse.next({
              request,
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      });

      const { data } = await supabase.auth.getUser();
      if (data?.user) {
        isAuthenticated = true;
      }
    } catch {
      isAuthenticated = false;
    }
  }

  // 3. Jika belum terautentikasi dan mencoba masuk ke halaman terproteksi -> Alihkan ke /login
  if (!isAuthenticated && !isLoginPage && !isAuthCallback) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(url);
  }

  // 4. Jika sudah terautentikasi dan membuka /login -> Alihkan ke dashboard utama /
  if (isAuthenticated && isLoginPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Proteksi semua rute internal, kecuali:
     * - _next/static & _next/image
     * - icon.svg, favicon.ico (aset favicon)
     * - File statis gambar (.svg, .png, .jpg, .webp, .ico)
     */
    "/((?!api/|_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
