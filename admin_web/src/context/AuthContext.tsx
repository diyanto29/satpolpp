"use client";

/**
 * ============================================================================
 * [SKRIPSI - BAB 3 & 4] AUTHENTICATION CONTEXT & SESSION PROVIDER
 * ============================================================================
 * Mengelola sesi autentikasi pengguna Satpol PP:
 * - Supabase Google OAuth 2.0 (Google Sign-In via GCP Credentials)
 * - Email / Password Authentication
 * - Mode Demo Fallback (untuk pengujian instan & presentasi sidang skripsi)
 * - Logout / Sign Out Global
 */

import React, { createContext, useContext, useEffect, useState } from "react";
import { User, Session } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: "admin" | "pimpinan" | "danru" | "anggota";
  nip?: string;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  session: Session | null;
  isLoading: boolean;
  signInWithGoogle: () => Promise<{ error: any }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error: any }>;
  signInDemoAdmin: () => void;
  signOut: () => Promise<void>;
}

const defaultAuthContext: AuthContextType = {
  user: null,
  profile: null,
  session: null,
  isLoading: false,
  signInWithGoogle: async () => ({ error: null }),
  signInWithEmail: async () => ({ error: null }),
  signInDemoAdmin: () => {},
  signOut: async () => {},
};

const AuthContext = createContext<AuthContextType>(defaultAuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const supabase = createClient();

  useEffect(() => {
    // 1. Cek sesi Supabase saat pertama kali dimuat
    const getInitialSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (data.session) {
          setSession(data.session);
          setUser(data.session.user);
          extractUserProfile(data.session.user);
        } else {
          // Cek apakah ada sesi Demo di localStorage atau cookie aktif
          const demoUser = typeof window !== "undefined" ? localStorage.getItem("satpolpp_demo_session") : null;
          if (demoUser) {
            try {
              setProfile(JSON.parse(demoUser));
            } catch {
              setProfile({
                id: "master-admin-01",
                name: "Administrator Satpol PP",
                email: "satpolpp883@gmail.com",
                avatarUrl: "",
                role: "admin",
                nip: "19850315 200902 1 001",
              });
            }
          } else if (typeof document !== "undefined" && document.cookie.includes("satpolpp_auth")) {
            setProfile({
              id: "master-admin-01",
              name: "Administrator Satpol PP",
              email: "satpolpp883@gmail.com",
              avatarUrl: "",
              role: "admin",
              nip: "19850315 200902 1 001",
            });
          }
        }
      } catch (err) {
        console.warn("Auth initialization note:", err);
      } finally {
        setIsLoading(false);
      }
    };

    getInitialSession();

    // 2. Langganan perubahan status auth (Realtime Auth Listener)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      setUser(currentSession?.user ?? null);
      if (currentSession?.user) {
        extractUserProfile(currentSession.user);
        if (typeof window !== "undefined") {
          localStorage.removeItem("satpolpp_demo_session");
        }
      } else {
        const demoUser = typeof window !== "undefined" ? localStorage.getItem("satpolpp_demo_session") : null;
        if (demoUser) {
          try {
            setProfile(JSON.parse(demoUser));
          } catch {
            setProfile(null);
          }
        } else if (typeof document !== "undefined" && document.cookie.includes("satpolpp_auth")) {
          setProfile({
            id: "master-admin-01",
            name: "Administrator Satpol PP",
            email: "satpolpp883@gmail.com",
            avatarUrl: "",
            role: "admin",
            nip: "19850315 200902 1 001",
          });
        } else {
          setProfile(null);
        }
      }
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Ekstrak profil dari metadata Google OAuth atau Auth Supabase
  const extractUserProfile = (authUser: User) => {
    const meta = authUser.user_metadata || {};
    const email = authUser.email || "";
    const isMasterAdmin = email.toLowerCase() === "satpolpp883@gmail.com";

    const fullName = isMasterAdmin
      ? "Super Administrator Satpol PP"
      : (meta.full_name || meta.name || email.split("@")[0] || "Administrator Mako");
    const avatar = meta.avatar_url || meta.picture || "";

    setProfile({
      id: authUser.id,
      name: fullName,
      email: email,
      avatarUrl: avatar,
      role: "admin",
      nip: isMasterAdmin ? "19850315 200902 1 001" : (meta.nip || "19800101 200501 1 001"),
    });
  };

  // 1. Sign In dengan Google OAuth (GCP -> Supabase)
  const signInWithGoogle = async () => {
    try {
      const redirectOrigin = typeof window !== "undefined" ? window.location.origin : "";
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${redirectOrigin}/auth/callback`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });
      return { error };
    } catch (err) {
      return { error: err };
    }
  };

  // 2. Sign In dengan Email (Opsional / Legacy)
  const signInWithEmail = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (data.user) {
        extractUserProfile(data.user);
      }
      return { error };
    } catch (err) {
      return { error: err };
    }
  };

  // 3. Demo Admin Login (Menggunakan akun master satpolpp883@gmail.com)
  const signInDemoAdmin = () => {
    const demoProfile: UserProfile = {
      id: "master-admin-01",
      name: "Super Administrator Satpol PP",
      email: "satpolpp883@gmail.com",
      avatarUrl: "",
      role: "admin",
      nip: "19850315 200902 1 001",
    };
    localStorage.setItem("satpolpp_demo_session", JSON.stringify(demoProfile));
    setProfile(demoProfile);
    if (typeof window !== "undefined") {
      document.cookie = "satpolpp_auth=demo_active; path=/; max-age=86400;";
      window.location.href = "/";
    }
  };

  // 4. Sign Out Global
  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn("SignOut Supabase note:", err);
    }
    localStorage.removeItem("satpolpp_demo_session");
    if (typeof window !== "undefined") {
      document.cookie = "satpolpp_auth=; path=/; max-age=0;";
      window.location.href = "/login";
    }
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        isLoading,
        signInWithGoogle,
        signInWithEmail,
        signInDemoAdmin,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  return context || defaultAuthContext;
}

