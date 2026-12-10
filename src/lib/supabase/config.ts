export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  if (url.includes("your-project-id") || key.includes("your-anon")) return false;
  return true;
}

export function isStandingsEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_STANDINGS === "true";
}
