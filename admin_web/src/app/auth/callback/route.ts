import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] GOOGLE OAUTH 2.0 CALLBACK HANDLER (PKCE EXCHANGE)
 * ============================================================================
 * Menerima authorization code dari Google OAuth melalui Supabase Auth
 * dan menukarkannya dengan session token (JWT) pengguna yang sah.
 * Menjamin cookie sesi tersimpan ke header Set-Cookie pada response redirect.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    // Siapkan response redirect terlebih dahulu agar Set-Cookie dapat disematkan
    const response = NextResponse.redirect(`${origin}${next}`);

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || "https://demo-satpolpp.supabase.co",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy",
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Pasang cookie penanda sesi aktif
      response.cookies.set("satpolpp_auth", "google_active", {
        path: "/",
        maxAge: 86400 * 7,
      });
      return response;
    }

    console.error("Supabase exchangeCodeForSession error:", error);
  }

  // Jika gagal, arahkan kembali ke login dengan kode error
  return NextResponse.redirect(`${origin}/login?error=oauth_exchange_failed`);
}
