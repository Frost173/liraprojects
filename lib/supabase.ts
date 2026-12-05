import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const BUCKET_PERFILES =
  process.env.SUPABASE_STORAGE_BUCKET_PERFILES || "perfiles";

export const BUCKET_EVIDENCIAS =
  process.env.SUPABASE_STORAGE_BUCKET_EVIDENCIAS || "evidencias";

let supabaseAdminClient: SupabaseClient | undefined;

export function getSupabaseAdmin(): SupabaseClient {
  if (supabaseAdminClient) {
    return supabaseAdminClient;
  }

  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Faltan las variables de entorno SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  supabaseAdminClient = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return supabaseAdminClient;
}
