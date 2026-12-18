import { NextResponse } from "next/server";
import {
  createServiceRoleSupabase,
  getAuthenticatedStaff,
  recordServerAuditLog,
} from "@/lib/supabase/admin-server";

export async function PATCH(req: Request) {
  const staff = await getAuthenticatedStaff(req);
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const service = createServiceRoleSupabase();
  if (!service) {
    return NextResponse.json({ error: "Service role not configured" }, { status: 500 });
  }

  const body = await req.json();
  const patch: Record<string, unknown> = {
    last_seen_at: new Date().toISOString(),
  };

  if (typeof body.display_name === "string") {
    patch.display_name = body.display_name.trim();
  }
  if (typeof body.title === "string") {
    patch.title = body.title.trim();
  }
  if (body.avatar_url !== undefined) {
    patch.avatar_url = body.avatar_url;
  }

  const { data, error } = await service
    .from("admin_users")
    .update(patch)
    .eq("email", staff.email)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!body.heartbeatOnly) {
    await recordServerAuditLog({
      actor_email: staff.email,
      actor_name: String(patch.display_name || staff.profile.display_name || staff.email),
      actor_role: staff.role,
      action: "profile_update",
      target_table: "admin_users",
      target_id: staff.email,
      target_label: String(patch.display_name || staff.email),
      summary: "Updated own profile",
    });
  }

  return NextResponse.json({ profile: data });
}
