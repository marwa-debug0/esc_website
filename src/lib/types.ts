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
  article_fr?: string;
  article_en?: string;
  article_photos?: string[];
  author_name?: string;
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
  email?: string | null;
  linkedin_url?: string | null;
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

export interface PlayerAbilityStat {
  label_fr: string;
  label_en: string;
  value: number; // 1 to 5
}

export interface TeamPlayer {
  id: string;
  name: string;
  sport: SportKey;
  gender: "boys" | "girls";
  promo: "1A" | "2A" | "3A";
  jersey_number: string;
  position_fr: string;
  position_en: string;
  bio_fr: string;
  bio_en: string;
  concern_fr: string;
  concern_en: string;
  signature_move_fr: string;
  signature_move_en: string;
  accent_color: string;
  photo_url: string | null;
  ability_stats: PlayerAbilityStat[];
  sort_order: number;
  starts_at: string | null;
  ends_at: string | null;
  is_published: boolean;
  is_placeholder?: boolean;
}

export interface ClubKit {
  id: string;
  season_year: string;
  title_fr: string;
  title_en: string;
  kit_type: "home" | "away" | "training" | "special";
  sport: SportKey | "all";
  description_fr: string;
  description_en: string;
  primary_color: string;
  secondary_color: string;
  image_url: string | null;
  back_image_url?: string | null;
  starts_at: string | null;
  ends_at: string | null;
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

export type AdminRole = "super_admin" | "admin" | "editor";

export interface AdminUser {
  email: string;
  role: AdminRole;
}

export interface StaffProfile {
  email: string;
  role: AdminRole;
  display_name: string;
  title: string;
  avatar_url: string | null;
  last_seen_at: string | null;
  created_by: string | null;
  created_at: string;
}

export type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "login"
  | "user_created"
  | "user_removed"
  | "profile_update";

export interface AuditLogEntry {
  id: string;
  actor_email: string;
  actor_name: string;
  actor_role: AdminRole;
  action: AuditAction;
  target_table: string;
  target_id: string;
  target_label: string;
  summary: string;
  created_at: string;
}
