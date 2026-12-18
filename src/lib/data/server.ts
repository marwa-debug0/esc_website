import type {
  BoardMember,
  ClubEvent,
  ClubKit,
  ClubStat,
  GalleryAlbum,
  HallOfFameEntry,
  MatchOfWeek,
  MatchResult,
  PosterItem,
  SchoolTeam,
  SponsorItem,
  TeamPlayer,
  WeeklySlot,
} from "@/lib/types";
import { createServerSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getInitialSeedState } from "./demo-store";
import { isItemVisible, type ContentTable } from "./repository";

async function fetchPublicTable<
  T extends { is_published?: boolean; starts_at?: string | null; ends_at?: string | null }
>(
  table: ContentTable,
  orderBy?: { column: string; ascending: boolean },
  isEvent = false
): Promise<T[]> {
  const seed = getInitialSeedState()[table] as unknown as T[];

  if (!isSupabaseConfigured()) {
    return seed.filter((item) => isItemVisible(item, { isEvent }));
  }

  try {
    const supabase = await createServerSupabase();
    if (!supabase) return seed.filter((item) => isItemVisible(item, { isEvent }));

    let query = supabase.from(table).select("*").eq("is_published", true);
    if (orderBy) {
      query = query.order(orderBy.column, { ascending: orderBy.ascending });
    }
    const { data, error } = await query;
    if (error || !data) return seed.filter((item) => isItemVisible(item, { isEvent }));
    return (data as T[]).filter((item) => isItemVisible(item, { isEvent }));
  } catch {
    return seed.filter((item) => isItemVisible(item, { isEvent }));
  }
}

export async function getClubStats(): Promise<ClubStat[]> {
  const seed = getInitialSeedState().club_stats;
  if (!isSupabaseConfigured()) return seed;
  try {
    const supabase = await createServerSupabase();
    if (!supabase) return seed;
    const { data, error } = await supabase
      .from("club_stats")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return seed;
    return data as ClubStat[];
  } catch {
    return seed;
  }
}

export async function getPublicHomeData() {
  const [events, weeklySlots, matchList, boardMembers, sponsors, albums, teams, stats] =
    await Promise.all([
      fetchPublicTable<ClubEvent>("club_events", { column: "starts_at", ascending: true }, true),
      fetchPublicTable<WeeklySlot>("weekly_slots", { column: "day_of_week", ascending: true }),
      fetchPublicTable<MatchOfWeek>("match_of_week", { column: "kickoff_at", ascending: false }),
      fetchPublicTable<BoardMember>("board_members", { column: "sort_order", ascending: true }),
      fetchPublicTable<SponsorItem>("sponsors"),
      fetchPublicTable<GalleryAlbum>("gallery_albums", { column: "event_date", ascending: false }),
      fetchPublicTable<SchoolTeam>("school_teams"),
      getClubStats(),
    ]);

  return {
    events,
    weeklySlots,
    matchOfWeek: matchList[0] ?? getInitialSeedState().match_of_week[0],
    boardMembers,
    sponsors,
    albums,
    teams,
    stats,
  };
}

export const getPublicEvents = () =>
  fetchPublicTable<ClubEvent>("club_events", { column: "starts_at", ascending: true }, true);

export async function getPublicEventById(id: string): Promise<ClubEvent | null> {
  const seedMatch =
    getInitialSeedState().club_events.find((e) => e.id === id) ?? null;

  if (!isSupabaseConfigured()) {
    return seedMatch;
  }

  try {
    const supabase = await createServerSupabase();
    if (!supabase) return seedMatch;
    const { data, error } = await supabase
      .from("club_events")
      .select("*")
      .eq("id", id)
      .eq("is_published", true)
      .maybeSingle();
    if (error || !data) return seedMatch;
    return data as ClubEvent;
  } catch {
    return seedMatch;
  }
}

export const getPublicWeeklySlots = () =>
  fetchPublicTable<WeeklySlot>("weekly_slots", { column: "day_of_week", ascending: true });

export const getPublicResults = () =>
  fetchPublicTable<MatchResult>("match_results", { column: "played_at", ascending: false });

export const getPublicBoardMembers = () =>
  fetchPublicTable<BoardMember>("board_members", { column: "sort_order", ascending: true });

export const getPublicHallOfFame = () =>
  fetchPublicTable<HallOfFameEntry>("hall_of_fame", { column: "year", ascending: true });

export const getPublicAlbums = () =>
  fetchPublicTable<GalleryAlbum>("gallery_albums", { column: "event_date", ascending: false });

export const getPublicPosters = () =>
  fetchPublicTable<PosterItem>("posters", { column: "year", ascending: false });

export const getPublicSponsors = () =>
  fetchPublicTable<SponsorItem>("sponsors");

export const getPublicSchoolTeams = () =>
  fetchPublicTable<SchoolTeam>("school_teams");

export const getPublicTeamPlayers = () =>
  fetchPublicTable<TeamPlayer>("team_players", { column: "sort_order", ascending: true });

export const getPublicClubKits = () =>
  fetchPublicTable<ClubKit>("club_kits", { column: "season_year", ascending: false });
