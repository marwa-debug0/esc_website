-- ENSIAS Sports Club (ESC) — Supabase Schema
-- Run this in your Supabase SQL Editor to initialize tables, RLS, and storage.

create extension if not exists "pgcrypto";

-- 1. Allow-listed Admin & Editor accounts
create table if not exists public.admin_users (
  email text primary key,
  role text not null check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

-- Helper functions for RLS
create or replace function public.is_esc_staff()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

create or replace function public.is_esc_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.admin_users
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      and role = 'admin'
  );
$$;

-- 2. Current Events
create table if not exists public.club_events (
  id uuid primary key default gen_random_uuid(),
  title_fr text not null,
  title_en text not null,
  description_fr text not null default '',
  description_en text not null default '',
  sport text not null default 'all',
  location_fr text not null default 'Terrain ENSIAS',
  location_en text not null default 'ENSIAS Outdoor Court',
  starts_at timestamptz,
  ends_at timestamptz,
  badge_override text check (badge_override in ('live', 'today', 'soon')),
  image_url text,
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. This Week Schedule
create table if not exists public.weekly_slots (
  id uuid primary key default gen_random_uuid(),
  day_of_week int not null check (day_of_week between 0 and 6),
  time_start text not null,
  time_end text not null,
  sport text not null,
  title_fr text not null,
  title_en text not null,
  location_fr text not null,
  location_en text not null,
  starts_at timestamptz,
  ends_at timestamptz,
  image_url text,
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Match of the Week
create table if not exists public.match_of_week (
  id uuid primary key default gen_random_uuid(),
  sport text not null,
  title_fr text not null,
  title_en text not null,
  home_team text not null default 'ENSIAS',
  away_team text not null,
  venue_fr text not null,
  venue_en text not null,
  kickoff_at timestamptz not null,
  is_recap boolean not null default false,
  home_score text not null default '',
  away_score text not null default '',
  preview_fr text not null default '',
  preview_en text not null default '',
  recap_fr text not null default '',
  recap_en text not null default '',
  player_of_match_name text not null default '',
  player_of_match_note_fr text not null default '',
  player_of_match_note_en text not null default '',
  image_url text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. Match Results
create table if not exists public.match_results (
  id uuid primary key default gen_random_uuid(),
  sport text not null,
  category text not null check (category in ('boys', 'girls', 'mixed')),
  competition_fr text not null,
  competition_en text not null,
  opponent text not null,
  esc_score text not null,
  opponent_score text not null,
  outcome text not null check (outcome in ('win', 'loss', 'draw', 'tbd')),
  played_at date not null,
  summary_fr text not null default '',
  summary_en text not null default '',
  image_url text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. Board Members (Collectible Cards)
create table if not exists public.board_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role_fr text not null,
  role_en text not null,
  promo text not null check (promo in ('1A', '2A', '3A')),
  fav_sport text not null,
  fun_line_fr text not null default '',
  fun_line_en text not null default '',
  stats jsonb not null default '{"stamina":80,"organization":80,"hype":80,"trashTalk":80}'::jsonb,
  photo_url text,
  starts_at timestamptz,
  ends_at timestamptz,
  sort_order int not null default 0,
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- 7. Hall of Fame / Timeline
create table if not exists public.hall_of_fame (
  id uuid primary key default gen_random_uuid(),
  year text not null,
  title_fr text not null,
  title_en text not null,
  category text not null check (category in ('trophy', 'milestone')),
  sport text not null default 'all',
  detail_fr text not null default '',
  detail_en text not null default '',
  image_url text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- 8. Gallery Albums
create table if not exists public.gallery_albums (
  id uuid primary key default gen_random_uuid(),
  title_fr text not null,
  title_en text not null,
  event_date date not null,
  sport text not null default 'all',
  cover_url text,
  photos jsonb not null default '[]'::jsonb,
  starts_at timestamptz,
  ends_at timestamptz,
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- 9. Poster Archive
create table if not exists public.posters (
  id uuid primary key default gen_random_uuid(),
  title_fr text not null,
  title_en text not null,
  sport text not null default 'all',
  year text not null default '2026',
  image_url text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- 10. Sponsors
create table if not exists public.sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tier text not null check (tier in ('main', 'partner', 'supporter')),
  tagline_fr text not null default '',
  tagline_en text not null default '',
  logo_url text,
  website_url text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- 11. School Teams
create table if not exists public.school_teams (
  id uuid primary key default gen_random_uuid(),
  sport text not null,
  gender text not null check (gender in ('boys', 'girls')),
  captain_name text not null,
  training_slot_fr text not null,
  training_slot_en text not null,
  bio_fr text not null default '',
  bio_en text not null default '',
  photo_url text,
  is_published boolean not null default false,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- 12. Club Stats (editable numbers)
create table if not exists public.club_stats (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  value_display text not null,
  label_fr text not null,
  label_en text not null,
  is_real boolean not null default false,
  sort_order int not null default 0
);

-- 13. Join Requests (Inbox)
create table if not exists public.join_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  promo_year text not null check (promo_year in ('1A', '2A', '3A')),
  sport text not null,
  level text not null check (level in ('beginner', 'intermediate', 'competitive')),
  whatsapp text not null,
  note text not null default '',
  status text not null default 'new' check (status in ('new', 'handled')),
  created_at timestamptz not null default now()
);

-- 14. Sponsor Inquiries (Inbox)
create table if not exists public.sponsor_inquiries (
  id uuid primary key default gen_random_uuid(),
  organization text not null,
  contact_name text not null,
  email text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'handled')),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.admin_users enable row level security;
alter table public.club_events enable row level security;
alter table public.weekly_slots enable row level security;
alter table public.match_of_week enable row level security;
alter table public.match_results enable row level security;
alter table public.board_members enable row level security;
alter table public.hall_of_fame enable row level security;
alter table public.gallery_albums enable row level security;
alter table public.posters enable row level security;
alter table public.sponsors enable row level security;
alter table public.school_teams enable row level security;
alter table public.club_stats enable row level security;
alter table public.join_requests enable row level security;
alter table public.sponsor_inquiries enable row level security;

-- admin_users policies
create policy "Staff can view own allow-list entry"
  on public.admin_users for select
  using (public.is_esc_staff());

create policy "Only admins manage allow-list"
  on public.admin_users for all
  using (public.is_esc_admin())
  with check (public.is_esc_admin());

-- Public content policies (published read for all; staff read/insert/update; admin delete)
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'club_events', 'weekly_slots', 'match_of_week', 'match_results',
    'board_members', 'hall_of_fame', 'gallery_albums', 'posters',
    'sponsors', 'school_teams'
  ]
  loop
    execute format('create policy "Public read published %I" on public.%I for select using (is_published = true or public.is_esc_staff())', tbl, tbl);
    execute format('create policy "Staff insert %I" on public.%I for insert with check (public.is_esc_staff())', tbl, tbl);
    execute format('create policy "Staff update %I" on public.%I for update using (public.is_esc_staff()) with check (public.is_esc_staff())', tbl, tbl);
    execute format('create policy "Admin delete %I" on public.%I for delete using (public.is_esc_admin())', tbl, tbl);
  end loop;
end $$;

-- club_stats policies
create policy "Public read club_stats" on public.club_stats for select using (true);
create policy "Staff manage club_stats" on public.club_stats for insert with check (public.is_esc_staff());
create policy "Staff update club_stats" on public.club_stats for update using (public.is_esc_staff());
create policy "Admin delete club_stats" on public.club_stats for delete using (public.is_esc_admin());

-- Inbox tables (public submit, staff view/update, admin delete)
create policy "Anyone can submit join request" on public.join_requests for insert with check (true);
create policy "Staff view join requests" on public.join_requests for select using (public.is_esc_staff());
create policy "Staff update join requests" on public.join_requests for update using (public.is_esc_staff());
create policy "Admin delete join requests" on public.join_requests for delete using (public.is_esc_admin());

create policy "Anyone can submit sponsor inquiry" on public.sponsor_inquiries for insert with check (true);
create policy "Staff view sponsor inquiries" on public.sponsor_inquiries for select using (public.is_esc_staff());
create policy "Staff update sponsor inquiries" on public.sponsor_inquiries for update using (public.is_esc_staff());
create policy "Admin delete sponsor inquiries" on public.sponsor_inquiries for delete using (public.is_esc_admin());

-- Storage bucket for compressed club photos & posters
insert into storage.buckets (id, name, public)
values ('esc-media', 'esc-media', true)
on conflict (id) do nothing;

create policy "Public read esc-media"
  on storage.objects for select
  using (bucket_id = 'esc-media');

create policy "Staff upload esc-media"
  on storage.objects for insert
  with check (bucket_id = 'esc-media' and public.is_esc_staff());

create policy "Staff update esc-media"
  on storage.objects for update
  using (bucket_id = 'esc-media' and public.is_esc_staff());

create policy "Admin delete esc-media"
  on storage.objects for delete
  using (bucket_id = 'esc-media' and public.is_esc_admin());
