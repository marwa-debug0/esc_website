import type {
  AdminRole,
  AuditAction,
  AuditLogEntry,
  BoardMember,
  ClubEvent,
  ClubKit,
  ClubStat,
  GalleryAlbum,
  HallOfFameEntry,
  JoinRequest,
  MatchOfWeek,
  MatchResult,
  PosterItem,
  SchoolTeam,
  SponsorInquiry,
  SponsorItem,
  StaffProfile,
  TeamPlayer,
  WeeklySlot,
} from "@/lib/types";
import {
  SEED_ALBUMS,
  SEED_BOARD_MEMBERS,
  SEED_CLUB_KITS,
  SEED_EVENTS,
  SEED_HALL_OF_FAME,
  SEED_JOIN_REQUESTS,
  SEED_MATCH_OF_WEEK,
  SEED_POSTERS,
  SEED_RESULTS,
  SEED_SCHOOL_TEAMS,
  SEED_SPONSORS,
  SEED_SPONSOR_INQUIRIES,
  SEED_STATS,
  SEED_TEAM_PLAYERS,
  SEED_WEEKLY_SLOTS,
} from "@/data/seed";

export interface DemoStaffAccount extends StaffProfile {
  password?: string;
}

export interface DemoStoreState {
  club_events: ClubEvent[];
  weekly_slots: WeeklySlot[];
  match_of_week: MatchOfWeek[];
  match_results: MatchResult[];
  board_members: BoardMember[];
  hall_of_fame: HallOfFameEntry[];
  gallery_albums: GalleryAlbum[];
  posters: PosterItem[];
  sponsors: SponsorItem[];
  school_teams: SchoolTeam[];
  team_players: TeamPlayer[];
  club_kits: ClubKit[];
  club_stats: ClubStat[];
  join_requests: JoinRequest[];
  sponsor_inquiries: SponsorInquiry[];
  staff_profiles: DemoStaffAccount[];
  audit_logs: AuditLogEntry[];
}

const nowIso = () => new Date().toISOString();

export const SEED_STAFF_PROFILES: DemoStaffAccount[] = [
  {
    email: "founder1@ensias.ma",
    role: "super_admin",
    display_name: "Super Admin 1 (You)",
    title: "Co-Lead / Super Admin",
    avatar_url: null,
    last_seen_at: nowIso(),
    created_by: "system",
    created_at: "2026-09-01T10:00:00.000Z",
    password: "esc-demo-password",
  },
  {
    email: "founder2@ensias.ma",
    role: "super_admin",
    display_name: "Super Admin 2 (Co-Founder)",
    title: "Co-Lead / Super Admin",
    avatar_url: null,
    last_seen_at: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    created_by: "system",
    created_at: "2026-09-01T10:00:00.000Z",
    password: "esc-demo-password",
  },
  {
    email: "editor@ensias.ma",
    role: "editor",
    display_name: "Rédacteur Média (Demo)",
    title: "Content Editor",
    avatar_url: null,
    last_seen_at: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    created_by: "founder1@ensias.ma",
    created_at: "2026-10-12T14:00:00.000Z",
    password: "esc-demo-password",
  },
];

export const SEED_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "aud-1",
    actor_email: "founder1@ensias.ma",
    actor_name: "Super Admin 1 (You)",
    actor_role: "super_admin",
    action: "login",
    target_table: "admin_users",
    target_id: "founder1@ensias.ma",
    target_label: "Dashboard session",
    summary: "Signed into /admin dashboard",
    created_at: nowIso(),
  },
];

export function pruneTwoMonthLogs(logs: AuditLogEntry[]): AuditLogEntry[] {
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - 2);
  const cutoffMs = cutoff.getTime();
  return logs.filter((l) => new Date(l.created_at).getTime() >= cutoffMs);
}

export function getInitialSeedState(): DemoStoreState {
  return {
    club_events: SEED_EVENTS,
    weekly_slots: SEED_WEEKLY_SLOTS,
    match_of_week: [SEED_MATCH_OF_WEEK],
    match_results: SEED_RESULTS,
    board_members: SEED_BOARD_MEMBERS,
    hall_of_fame: SEED_HALL_OF_FAME,
    gallery_albums: SEED_ALBUMS,
    posters: SEED_POSTERS,
    sponsors: SEED_SPONSORS,
    school_teams: SEED_SCHOOL_TEAMS,
    team_players: SEED_TEAM_PLAYERS,
    club_kits: SEED_CLUB_KITS,
    club_stats: SEED_STATS,
    join_requests: SEED_JOIN_REQUESTS,
    sponsor_inquiries: SEED_SPONSOR_INQUIRIES,
    staff_profiles: SEED_STAFF_PROFILES,
    audit_logs: SEED_AUDIT_LOGS,
  };
}

const STORAGE_KEY = "esc_demo_store_v2";

export function readDemoStore(): DemoStoreState {
  if (typeof window === "undefined") return getInitialSeedState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialSeedState();
    const parsed = { ...getInitialSeedState(), ...JSON.parse(raw) } as DemoStoreState;
    return {
      ...parsed,
      audit_logs: pruneTwoMonthLogs(parsed.audit_logs || []),
    };
  } catch {
    return getInitialSeedState();
  }
}

export function writeDemoStore(next: DemoStoreState): void {
  if (typeof window === "undefined") return;
  try {
    const cleaned: DemoStoreState = {
      ...next,
      audit_logs: pruneTwoMonthLogs(next.audit_logs || []),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function appendDemoAuditLog(entry: {
  actor_email: string;
  actor_name: string;
  actor_role: AdminRole;
  action: AuditAction;
  target_table: string;
  target_id: string;
  target_label: string;
  summary: string;
}) {
  const store = readDemoStore();
  const nextLog: AuditLogEntry = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ...entry,
    created_at: new Date().toISOString(),
  };
  const updatedStaff = store.staff_profiles.map((s) =>
    s.email.toLowerCase() === entry.actor_email.toLowerCase()
      ? { ...s, last_seen_at: new Date().toISOString() }
      : s
  );
  writeDemoStore({
    ...store,
    staff_profiles: updatedStaff,
    audit_logs: pruneTwoMonthLogs([nextLog, ...(store.audit_logs || [])]),
  });
}
