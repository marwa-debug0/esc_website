import { NextResponse } from "next/server";
import type { AdminRole } from "@/lib/types";
import {
  createServiceRoleSupabase,
  getAuthenticatedStaff,
  isServiceRoleConfigured,
  recordServerAuditLog,
} from "@/lib/supabase/admin-server";

export async function GET(req: Request) {
  const staff = await getAuthenticatedStaff(req);
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const service = createServiceRoleSupabase();
  if (!service) {
    return NextResponse.json({ staff: [staff.profile], current: staff.profile });
  }

  if (staff.role === "super_admin") {
    const { data, error } = await service
      .from("admin_users")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ staff: data, current: staff.profile });
  }

  return NextResponse.json({ staff: [staff.profile], current: staff.profile });
}

export async function POST(req: Request) {
  const staff = await getAuthenticatedStaff(req);
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (staff.role !== "super_admin") {
    return NextResponse.json({ error: "Super Admin access required" }, { status: 403 });
  }
  if (!isServiceRoleConfigured()) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is missing in .env.local" },
      { status: 500 }
    );
  }

  const body = await req.json();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const role = (body.role as AdminRole) || "editor";
  const displayName = String(body.display_name || email.split("@")[0] || "").trim();
  const title = String(body.title || (role === "editor" ? "Editor" : "Admin")).trim();

  if (!email || password.length < 6) {
    return NextResponse.json(
      { error: "Valid email and password (min 6 characters) required." },
      { status: 400 }
    );
  }
  if (!["super_admin", "admin", "editor"].includes(role)) {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }

  const service = createServiceRoleSupabase()!;

  // Create user in Supabase Auth (or update password if account already exists)
  const { error: createErr } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { display_name: displayName },
  });

  if (createErr && !createErr.message.toLowerCase().includes("already")) {
    return NextResponse.json({ error: createErr.message }, { status: 400 });
  }

  const { data: upserted, error: dbErr } = await service
    .from("admin_users")
    .upsert({
      email,
      role,
      display_name: displayName,
      title,
      created_by: staff.email,
    })
    .select()
    .single();

  if (dbErr) {
    return NextResponse.json({ error: dbErr.message }, { status: 500 });
  }

  await recordServerAuditLog({
    actor_email: staff.email,
    actor_name: staff.profile.display_name || staff.email,
    actor_role: staff.role,
    action: "user_created",
    target_table: "admin_users",
    target_id: email,
    target_label: `${displayName} (${role})`,
    summary: `Added ${email} as ${role}`,
  });

  return NextResponse.json({ member: upserted });
}

export async function PATCH(req: Request) {
  const staff = await getAuthenticatedStaff(req);
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (staff.role !== "super_admin") {
    return NextResponse.json({ error: "Super Admin access required" }, { status: 403 });
  }

  const service = createServiceRoleSupabase();
  if (!service) {
    return NextResponse.json({ error: "Service role not configured" }, { status: 500 });
  }

  const body = await req.json();
  const email = String(body.email || "").trim().toLowerCase();
  const nextRole = body.role as AdminRole;

  if (!email || !["super_admin", "admin", "editor"].includes(nextRole)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { data, error } = await service
    .from("admin_users")
    .update({ role: nextRole })
    .eq("email", email)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordServerAuditLog({
    actor_email: staff.email,
    actor_name: staff.profile.display_name || staff.email,
    actor_role: staff.role,
    action: "update",
    target_table: "admin_users",
    target_id: email,
    target_label: email,
    summary: `Changed role of ${email} to ${nextRole}`,
  });

  return NextResponse.json({ member: data });
}

export async function DELETE(req: Request) {
  const staff = await getAuthenticatedStaff(req);
  if (!staff) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (staff.role !== "super_admin") {
    return NextResponse.json({ error: "Super Admin access required" }, { status: 403 });
  }

  const service = createServiceRoleSupabase();
  if (!service) {
    return NextResponse.json({ error: "Service role not configured" }, { status: 500 });
  }

  const { searchParams } = new URL(req.url);
  const email = String(searchParams.get("email") || "").trim().toLowerCase();
  if (!email || email === staff.email.toLowerCase()) {
    return NextResponse.json(
      { error: "Cannot delete missing or own Super Admin account." },
      { status: 400 }
    );
  }

  await service.from("admin_users").delete().eq("email", email);

  // Also remove matching Supabase Auth user if present
  const { data: usersList } = await service.auth.admin.listUsers();
  const matched = usersList?.users?.find(
    (u) => u.email?.toLowerCase() === email
  );
  if (matched) {
    await service.auth.admin.deleteUser(matched.id);
  }

  await recordServerAuditLog({
    actor_email: staff.email,
    actor_name: staff.profile.display_name || staff.email,
    actor_role: staff.role,
    action: "user_removed",
    target_table: "admin_users",
    target_id: email,
    target_label: email,
    summary: `Removed ${email} from dashboard access`,
  });

  return NextResponse.json({ ok: true });
}
