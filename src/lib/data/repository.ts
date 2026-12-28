import type {
  AdminRole,
  AuditAction,
  ClubEvent,
  EventBadge,
  JoinRequest,
  SponsorInquiry,
} from "@/lib/types";
import { createBrowserSupabase } from "@/lib/supabase/client";
import {
  appendDemoAuditLog,
  getInitialSeedState,
  readDemoStore,
  writeDemoStore,
  type DemoStoreState,
} from "./demo-store";

export type ContentTable =
  | "club_events"
  | "weekly_slots"
  | "match_of_week"
  | "match_results"
  | "board_members"
  | "hall_of_fame"
  | "gallery_albums"
  | "posters"
  | "sponsors"
  | "school_teams"
  | "team_players"
  | "club_kits";

export function isPlaceholderItem(item: unknown): boolean {
  if (!item || typeof item !== "object") return false;
  const record = item as Record<string, unknown>;
  if (record.is_placeholder === true) return true;
  return Object.values(record).some((val) => {
    if (typeof val === "string") {
      return val.toUpperCase().includes("PLACEHOLDER");
    }
    if (Array.isArray(val)) {
      return val.some((entry) =>
        typeof entry === "string"
          ? entry.toUpperCase().includes("PLACEHOLDER")
          : isPlaceholderItem(entry)
      );
    }
    if (val && typeof val === "object") {
      return isPlaceholderItem(val);
    }
    return false;
  });
}

export function isItemVisible(
  item: {
    is_published?: boolean;
    starts_at?: string | null;
    ends_at?: string | null;
    is_placeholder?: boolean;
  },
  options: { isEvent?: boolean; includeDrafts?: boolean; includePlaceholders?: boolean } = {}
): boolean {
  if (!options.includePlaceholders && isPlaceholderItem(item)) return false;
  if (!options.includeDrafts && item.is_published === false) return false;
  if (options.includeDrafts) return true;

  const now = new Date();
  if (item.ends_at && new Date(item.ends_at) < now) {
    return false;
  }

  if (!options.isEvent && item.starts_at && new Date(item.starts_at) > now) {
    return false;
  }

  return true;
}

export function computeEventBadge(event: ClubEvent): EventBadge {
  if (event.badge_override) return event.badge_override;
  const now = new Date();
  const start = event.starts_at ? new Date(event.starts_at) : null;
  const end = event.ends_at ? new Date(event.ends_at) : null;

  if (start && end && now >= start && now <= end) return "live";
  if (start) {
    const sameDay =
      start.getFullYear() === now.getFullYear() &&
      start.getMonth() === now.getMonth() &&
      start.getDate() === now.getDate();
    if (sameDay) return "today";
  }
  return "soon";
}

export async function submitJoinRequest(
  payload: Omit<JoinRequest, "id" | "status" | "created_at">
): Promise<{ ok: boolean; mode: "supabase" | "demo" }> {
  const supabase = createBrowserSupabase();
  if (supabase) {
    const { error } = await supabase.from("join_requests").insert({
      ...payload,
      status: "new",
    });
    if (error) throw error;
    return { ok: true, mode: "supabase" };
  }

  const store = readDemoStore();
  const nextItem: JoinRequest = {
    ...payload,
    id: `jr-${Date.now()}`,
    status: "new",
    created_at: new Date().toISOString(),
  };
  writeDemoStore({ ...store, join_requests: [nextItem, ...store.join_requests] });
  return { ok: true, mode: "demo" };
}

export async function submitSponsorInquiry(
  payload: Omit<SponsorInquiry, "id" | "status" | "created_at">
): Promise<{ ok: boolean; mode: "supabase" | "demo" }> {
  const supabase = createBrowserSupabase();
  if (supabase) {
    const { error } = await supabase.from("sponsor_inquiries").insert({
      ...payload,
      status: "new",
    });
    if (error) throw error;
    return { ok: true, mode: "supabase" };
  }

  const store = readDemoStore();
  const nextItem: SponsorInquiry = {
    ...payload,
    id: `si-${Date.now()}`,
    status: "new",
    created_at: new Date().toISOString(),
  };
  writeDemoStore({ ...store, sponsor_inquiries: [nextItem, ...store.sponsor_inquiries] });
  return { ok: true, mode: "demo" };
}

export async function adminFetchAll(): Promise<DemoStoreState> {
  const supabase = createBrowserSupabase();
  if (!supabase) return readDemoStore();

  const tables = [
    "club_events",
    "weekly_slots",
    "match_of_week",
    "match_results",
    "board_members",
    "hall_of_fame",
    "gallery_albums",
    "posters",
    "sponsors",
    "school_teams",
    "team_players",
    "club_kits",
    "club_stats",
    "join_requests",
    "sponsor_inquiries",
  ] as const;

  const results = await Promise.all(tables.map((t) => supabase.from(t).select("*")));

  const seed = getInitialSeedState();
  const next: Record<string, unknown> = { ...seed };
  tables.forEach((t, idx) => {
    const res = results[idx];
    if (!res.error && res.data) {
      next[t] = res.data;
    }
  });
  return next as unknown as DemoStoreState;
}

export async function logAdminAction(
  entry: {
    actor_email: string;
    actor_name: string;
    actor_role: AdminRole;
    action: AuditAction;
    target_table: string;
    target_id: string;
    target_label: string;
    summary: string;
  },
  token?: string
) {
  const supabase = createBrowserSupabase();
  if (supabase) {
    try {
      await fetch("/api/admin/audit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(entry),
      });
    } catch {
      // Non-fatal if offline
    }
    return;
  }
  appendDemoAuditLog(entry);
}

function toReadableDbError(error: { message?: string; details?: string; hint?: string; code?: string }): Error {
  const msg = error.message || "Supabase database error";
  if (error.code === "42703" || error.code === "PGRST204") {
    return new Error(
      `${msg} — Re-run the latest supabase/schema.sql in Supabase SQL Editor to update table columns.`
    );
  }
  const extra = [error.details, error.hint].filter(Boolean).join(" | ");
  return new Error(extra ? `${msg} (${extra})` : msg);
}

export async function adminUpsertRecord<K extends keyof DemoStoreState>(
  table: K,
  record: DemoStoreState[K][number]
): Promise<DemoStoreState[K][number]> {
  const supabase = createBrowserSupabase();
  if (supabase) {
    const { data, error } = await supabase.from(table).upsert(record).select().single();
    if (error) {
      // Fallback for older schema if optional empty board contact fields weren't migrated yet
      if (table === "board_members" && (error.code === "42703" || error.code === "PGRST204")) {
        const rec = record as unknown as Record<string, unknown>;
        if (!rec.email && !rec.linkedin_url) {
          const rest = { ...rec };
          delete rest.email;
          delete rest.linkedin_url;
          const retry = await supabase.from(table).upsert(rest).select().single();
          if (!retry.error) return retry.data as DemoStoreState[K][number];
          throw toReadableDbError(retry.error);
        }
      }
      throw toReadableDbError(error);
    }
    return data as DemoStoreState[K][number];
  }

  const store = readDemoStore();
  const list = store[table] as Array<{ id: string }>;
  const item = record as { id?: string };
  const finalRecord = item.id
    ? { ...record }
    : { ...record, id: `${String(table).slice(0, 3)}-${Date.now()}` };

  const exists = list.some((r) => r.id === (finalRecord as { id: string }).id);
  const updated = exists
    ? list.map((r) => (r.id === (finalRecord as { id: string }).id ? finalRecord : r))
    : [finalRecord, ...list];

  writeDemoStore({ ...store, [table]: updated });
  return finalRecord as DemoStoreState[K][number];
}

export async function adminDeleteRecord<K extends keyof DemoStoreState>(
  table: K,
  id: string
): Promise<void> {
  const supabase = createBrowserSupabase();
  if (supabase) {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) throw toReadableDbError(error);
    return;
  }

  const store = readDemoStore();
  const list = store[table] as Array<{ id: string }>;
  writeDemoStore({
    ...store,
    [table]: list.filter((r) => r.id !== id),
  });
}
