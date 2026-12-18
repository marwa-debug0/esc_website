import { createClient } from "@supabase/supabase-js";
import type { AdminRole, AuditAction, StaffProfile } from "@/lib/types";
import { createServerSupabase } from "./server";
import { isSupabaseConfigured } from "./config";

export function isServiceRoleConfigured(): boolean {
  return (
    isSupabaseConfigured() &&
    Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY) &&
    !process.env.SUPABASE_SERVICE_ROLE_KEY!.includes("your-service-role")
  );
}

export function createServiceRoleSupabase() {
  if (!isServiceRoleConfigured()) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}

export function getEnvSuperAdminEmails(): string[] {
  const raw = process.env.SUPER_ADMIN_EMAILS || "";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function twoMonthsAgoIso(): string {
  const d = new Date();
  d.setMonth(d.getMonth() - 2);
  return d.toISOString();
}

export async function getAuthenticatedStaff(
  req?: Request
): Promise<{
  email: string;
  role: AdminRole;
  profile: StaffProfile;
} | null> {
  const supabase = await createServerSupabase();
  if (!supabase) return null;

  let userEmail: string | undefined;
  const serviceClient = createServiceRoleSupabase();

  // Try Bearer token first (preferred during immediate login), then cookie session
  const authHeader = req?.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    const { data } = await (serviceClient ?? supabase).auth.getUser(token);
    userEmail = data.user?.email;
  }

  if (!userEmail) {
    const { data } = await supabase.auth.getUser();
    userEmail = data.user?.email;
  }

  if (!userEmail) return null;
  const emailLower = userEmail.toLowerCase();

  const reader = serviceClient ?? supabase;
  const { data: row, error: readErr } = await reader
    .from("admin_users")
    .select("*")
    .ilike("email", emailLower)
    .maybeSingle();

  if (readErr) {
    console.error("getAuthenticatedStaff readErr:", readErr.message);
  }

  const envSuperAdmins = getEnvSuperAdminEmails();
  const isEnvSuper = envSuperAdmins.includes(emailLower);

  if (!row && isEnvSuper && serviceClient) {
    const fresh: StaffProfile = {
      email: emailLower,
      role: "super_admin",
      display_name: emailLower.split("@")[0],
      title: "Super Admin",
      avatar_url: null,
      last_seen_at: new Date().toISOString(),
      created_by: "system",
      created_at: new Date().toISOString(),
    };
    const { error: upsertErr } = await serviceClient.from("admin_users").upsert(fresh);
    if (upsertErr) {
      console.error("getAuthenticatedStaff bootstrap error:", upsertErr.message);
    }
    return { email: emailLower, role: "super_admin", profile: fresh };
  }

  if (!row) return null;

  const profile = row as StaffProfile;
  const effectiveRole: AdminRole = isEnvSuper ? "super_admin" : profile.role;

  return {
    email: profile.email,
    role: effectiveRole,
    profile: { ...profile, role: effectiveRole },
  };
}

export async function recordServerAuditLog(entry: {
  actor_email: string;
  actor_name: string;
  actor_role: AdminRole;
  action: AuditAction;
  target_table?: string;
  target_id?: string;
  target_label?: string;
  summary?: string;
}) {
  const adminClient = createServiceRoleSupabase();
  if (!adminClient) return;

  // Enforce 2-month retention window
  await adminClient
    .from("audit_logs")
    .delete()
    .lt("created_at", twoMonthsAgoIso());

  await adminClient.from("audit_logs").insert({
    actor_email: entry.actor_email,
    actor_name: entry.actor_name,
    actor_role: entry.actor_role,
    action: entry.action,
    target_table: entry.target_table ?? "",
    target_id: entry.target_id ?? "",
    target_label: entry.target_label ?? "",
    summary: entry.summary ?? "",
  });
}
