import type {
  ClubEvent,
  EventBadge,
  JoinRequest,
  SponsorInquiry,
} from "@/lib/types";
import { createBrowserSupabase } from "@/lib/supabase/client";
import {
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
  | "school_teams";

export function isItemVisible(
  item: { is_published?: boolean; starts_at?: string | null; ends_at?: string | null },
  options: { isEvent?: boolean; includeDrafts?: boolean } = {}
): boolean {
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

export async function adminUpsertRecord<K extends keyof DemoStoreState>(
  table: K,
  record: DemoStoreState[K][number]
): Promise<DemoStoreState[K][number]> {
  const supabase = createBrowserSupabase();
  if (supabase) {
    const { data, error } = await supabase.from(table).upsert(record).select().single();
    if (error) throw error;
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
    if (error) throw error;
    return;
  }

  const store = readDemoStore();
  const list = store[table] as Array<{ id: string }>;
  writeDemoStore({
    ...store,
    [table]: list.filter((r) => r.id !== id),
  });
}
