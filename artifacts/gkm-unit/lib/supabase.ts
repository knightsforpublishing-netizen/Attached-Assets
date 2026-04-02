import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL ??
  (typeof globalThis !== "undefined" && (globalThis as any).__SUPABASE_URL__) ??
  "";

const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ??
  (typeof globalThis !== "undefined" && (globalThis as any).__SUPABASE_ANON_KEY__) ??
  "";

if (!supabaseUrl || !supabaseUrl.startsWith("http")) {
  console.warn(
    "[GKM] Supabase URL not configured. Set EXPO_PUBLIC_SUPABASE_URL in environment secrets."
  );
}

export const supabase = supabaseUrl.startsWith("http")
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null as any;
