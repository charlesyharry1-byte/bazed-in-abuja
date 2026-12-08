import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Accepts the project URL or a REST URL that already includes `/rest/v1`. */
export function resolveSupabaseUrl(value: string) {
  return value.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/i, "");
}

export const supabaseUrl = resolveSupabaseUrl(rawUrl);
export const supabaseAnonKey = anonKey;

export const supabase: SupabaseClient | null =
  supabaseUrl && anonKey ? createClient(supabaseUrl, anonKey) : null;
