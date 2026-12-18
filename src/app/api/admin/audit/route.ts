import { NextResponse } from "next/server";
import type { AuditAction } from "@/lib/types";
import {
  createServiceRoleSupabase,
  getAuthenticatedStaff,
  recordServerAuditLog,
  twoMonthsAgoIso,
} from "@/lib/supabase/admin-server";

export async function GET(req: Request) {
  const staff = await getAuthenticatedStaff(req);
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (staff.role !== "super_admin") {
    return NextResponse.json({ error: "Super Admin access required" }, { status: 403 });
  }

  const service = createServiceRoleSupabase();
  if (!service) {
    return NextResponse.json({ logs: [] });
  }

  // Prune anything older than 2 months before returning logs
  const cutoff = twoMonthsAgoIso();
  await service.from("audit_logs").delete().lt("created_at", cutoff);

  const { data, error } = await service
    .from("audit_logs")
    .select("*")
    .gte("created_at", cutoff)
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ logs: data });
}

export async function POST(req: Request) {
  const staff = await getAuthenticatedStaff(req);
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const action = body.action as AuditAction;
  if (!["create", "update", "delete", "login"].includes(action)) {
    return NextResponse.json({ error: "Invalid audit action" }, { status: 400 });
  }

  await recordServerAuditLog({
    actor_email: staff.email,
    actor_name: staff.profile.display_name || staff.email,
    actor_role: staff.role,
    action,
    target_table: String(body.target_table || ""),
    target_id: String(body.target_id || ""),
    target_label: String(body.target_label || ""),
    summary: String(body.summary || ""),
  });

  // Also refresh last_seen_at for active session tracking
  const service = createServiceRoleSupabase();
  if (service) {
    await service
      .from("admin_users")
      .update({ last_seen_at: new Date().toISOString() })
      .eq("email", staff.email);
  }

  return NextResponse.json({ ok: true });
}
