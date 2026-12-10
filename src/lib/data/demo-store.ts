import type {
  BoardMember,
  ClubEvent,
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
  WeeklySlot,
} from "@/lib/types";
import {
  SEED_ALBUMS,
  SEED_BOARD_MEMBERS,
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
  SEED_WEEKLY_SLOTS,
} from "@/data/seed";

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
  club_stats: ClubStat[];
  join_requests: JoinRequest[];
  sponsor_inquiries: SponsorInquiry[];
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
    club_stats: SEED_STATS,
    join_requests: SEED_JOIN_REQUESTS,
    sponsor_inquiries: SEED_SPONSOR_INQUIRIES,
  };
}

const STORAGE_KEY = "esc_demo_store_v1";

export function readDemoStore(): DemoStoreState {
  if (typeof window === "undefined") return getInitialSeedState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialSeedState();
    return { ...getInitialSeedState(), ...JSON.parse(raw) };
  } catch {
    return getInitialSeedState();
  }
}

export function writeDemoStore(next: DemoStoreState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}
