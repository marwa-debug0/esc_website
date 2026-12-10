export type Locale = "fr" | "en";

export type SportKey =
  | "volleyball"
  | "football"
  | "basketball"
  | "ping-pong"
  | "badminton"
  | "esports"
  | "billiards"
  | "chess";

export type EventBadge = "live" | "today" | "soon";

export interface ClubEvent {
  id: string;
  title_fr: string;
  title_en: string;
  description_fr: string;
  description_en: string;
  sport: SportKey | "all";
  location_fr: string;
  location_en: string;
  starts_at: string | null;
  ends_at: string | null;
  badge_override: EventBadge | null;
  image_url: string | null;
  is_published: boolean;
  is_placeholder?: boolean;
  created_at?: string;
}

export interface WeeklySlot {
  id: string;
  day_of_week: number; // 0 = Mon ... 6 = Sun
  time_start: string;
  time_end: string;
  sport: SportKey;
  title_fr: string;
  title_en: string;
  location_fr: string;
  location_en: string;
  starts_at: string | null;
  ends_at: string | null;
  image_url: string | null;
  is_published: boolean;
  is_placeholder?: boolean;
}

export interface MatchOfWeek {
  id: string;
  sport: SportKey;
  title_fr: string;
  title_en: string;
  home_team: string;
  away_team: string;
  venue_fr: string;
  venue_en: string;
  kickoff_at: string;
  is_recap: boolean;
  home_score: string;
  away_score: string;
  preview_fr: string;
  preview_en: string;
  recap_fr: string;
  recap_en: string;
  player_of_match_name: string;
  player_of_match_note_fr: string;
  player_of_match_note_en: string;
  image_url: string | null;
  starts_at: string | null;
  ends_at: string | null;
  is_published: boolean;
  is_placeholder?: boolean;
}

export interface MatchResult {
  id: string;
  sport: SportKey;
  category: "boys" | "girls" | "mixed";
  competition_fr: string;
  competition_en: string;
  opponent: string;
  esc_score: string;
  opponent_score: string;
  outcome: "win" | "loss" | "draw" | "tbd";
  played_at: string;
  summary_fr: string;
  summary_en: string;
  image_url: string | null;
  starts_at: string | null;
  ends_at: string | null;
  is_published: boolean;
  is_placeholder?: boolean;
}

export interface BoardMember {
  id: string;
  name: string;
  role_fr: string;
  role_en: string;
  promo: "1A" | "2A" | "3A";
  fav_sport: SportKey;
  fun_line_fr: string;
  fun_line_en: string;
  stats: {
    stamina: number;
    organization: number;
    hype: number;
    trashTalk: number;
  };
  photo_url: string | null;
  starts_at: string | null;
  ends_at: string | null;
  sort_order: number;
  is_published: boolean;
  is_placeholder?: boolean;
}

export interface HallOfFameEntry {
  id: string;
  year: string;
  title_fr: string;
  title_en: string;
  category: "trophy" | "milestone";
  sport: SportKey | "all";
  detail_fr: string;
  detail_en: string;
  image_url: string | null;
  starts_at: string | null;
  ends_at: string | null;
  is_published: boolean;
  is_placeholder?: boolean;
}

export interface GalleryAlbum {
  id: string;
  title_fr: string;
  title_en: string;
  event_date: string;
  sport: SportKey | "all";
  cover_url: string | null;
  photos: { url: string; caption_fr: string; caption_en: string }[];
  starts_at: string | null;
  ends_at: string | null;
  is_published: boolean;
  is_placeholder?: boolean;
}

export interface PosterItem {
  id: string;
  title_fr: string;
  title_en: string;
  sport: SportKey | "all";
  year: string;
  image_url: string | null;
  starts_at: string | null;
  ends_at: string | null;
  is_published: boolean;
  is_placeholder?: boolean;
}

export interface SponsorItem {
  id: string;
  name: string;
  tier: "main" | "partner" | "supporter";
  tagline_fr: string;
  tagline_en: string;
  logo_url: string | null;
  website_url: string | null;
  starts_at: string | null;
  ends_at: string | null;
  is_published: boolean;
  is_placeholder?: boolean;
}

export interface ClubStat {
  id: string;
  key: string;
  value_display: string;
  label_fr: string;
  label_en: string;
  is_real: boolean;
  sort_order: number;
}

export interface SchoolTeam {
  id: string;
  sport: SportKey;
  gender: "boys" | "girls";
  captain_name: string;
  training_slot_fr: string;
  training_slot_en: string;
  bio_fr: string;
  bio_en: string;
  photo_url: string | null;
  is_published: boolean;
  is_placeholder?: boolean;
}

export interface JoinRequest {
  id: string;
  full_name: string;
  promo_year: "1A" | "2A" | "3A";
  sport: SportKey;
  level: "beginner" | "intermediate" | "competitive";
  whatsapp: string;
  note: string;
  status: "new" | "handled";
  created_at: string;
}

export interface SponsorInquiry {
  id: string;
  organization: string;
  contact_name: string;
  email: string;
  message: string;
  status: "new" | "handled";
  created_at: string;
}

export type AdminRole = "admin" | "editor";

export interface AdminUser {
  email: string;
  role: AdminRole;
}
