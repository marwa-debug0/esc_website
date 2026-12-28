-- ENSIAS Sports Club (ESC) — Phases 5–10 Migration
-- New tables only (does not modify schema.sql, existing RLS policies, or auth code).
-- All tables enable RLS using existing public.is_esc_staff() / public.is_esc_admin() helpers.

-- ============================================================================
-- PHASE 5: MUSEUM (/hall-of-fame) — MVPs, Alumni (consent-gated), Memories
-- ============================================================================

create table if not exists public.museum_mvps (
  id uuid primary key default gen_random_uuid(),
  player_name text not null,
  sport text not null default 'all',
  month_year text not null,
  role_label_fr text not null default '',
  role_label_en text not null default '',
  story_fr text not null default '',
  story_en text not null default '',
  photo_url text,
  is_record boolean not null default false,
  record_stat_fr text not null default '',
  record_stat_en text not null default '',
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.museum_alumni (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  promo_year text not null,
  sport text not null default 'all',
  current_role_fr text not null default '',
  current_role_en text not null default '',
  photo_url text,
  linkedin_url text,
  consent_given boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.museum_memories (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  memory_year text not null default '',
  story text not null,
  photo_url text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.museum_mvps enable row level security;
alter table public.museum_alumni enable row level security;
alter table public.museum_memories enable row level security;

create policy "Public read published museum_mvps"
  on public.museum_mvps for select
  using (is_published = true or public.is_esc_staff());
create policy "Staff write museum_mvps"
  on public.museum_mvps for insert
  with check (public.is_esc_staff());
create policy "Staff update museum_mvps"
  on public.museum_mvps for update
  using (public.is_esc_staff()) with check (public.is_esc_staff());
create policy "Admin delete museum_mvps"
  on public.museum_mvps for delete
  using (public.is_esc_admin());

create policy "Public read consented museum_alumni"
  on public.museum_alumni for select
  using ((is_published = true and consent_given = true) or public.is_esc_staff());
create policy "Staff write museum_alumni"
  on public.museum_alumni for insert
  with check (public.is_esc_staff());
create policy "Staff update museum_alumni"
  on public.museum_alumni for update
  using (public.is_esc_staff()) with check (public.is_esc_staff());
create policy "Admin delete museum_alumni"
  on public.museum_alumni for delete
  using (public.is_esc_admin());

create policy "Public submit pending museum_memories"
  on public.museum_memories for insert
  with check (status = 'pending');
create policy "Public read approved museum_memories"
  on public.museum_memories for select
  using (status = 'approved' or public.is_esc_staff());
create policy "Staff update museum_memories"
  on public.museum_memories for update
  using (public.is_esc_staff()) with check (public.is_esc_staff());
create policy "Admin delete museum_memories"
  on public.museum_memories for delete
  using (public.is_esc_admin());

-- ============================================================================
-- PHASE 8: PLAYER OF THE MONTH VOTE (/vote)
-- ============================================================================

create table if not exists public.monthly_polls (
  id uuid primary key default gen_random_uuid(),
  month_key text not null,
  title_fr text not null,
  title_en text not null,
  status text not null default 'draft' check (status in ('draft', 'open', 'closed')),
  closes_at timestamptz not null,
  results_visibility text not null default 'after_close' check (results_visibility in ('after_close', 'live')),
  winner_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.poll_candidates (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.monthly_polls(id) on delete cascade,
  player_name text not null,
  sport text not null default 'all',
  reason_fr text not null default '',
  reason_en text not null default '',
  photo_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.poll_votes (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.monthly_polls(id) on delete cascade,
  candidate_id uuid not null references public.poll_candidates(id) on delete cascade,
  voter_hash text not null,
  created_at timestamptz not null default now(),
  unique (poll_id, voter_hash)
);

alter table public.monthly_polls enable row level security;
alter table public.poll_candidates enable row level security;
alter table public.poll_votes enable row level security;

create policy "Public read open or closed monthly_polls"
  on public.monthly_polls for select
  using (status in ('open', 'closed') or public.is_esc_staff());
create policy "Staff write monthly_polls"
  on public.monthly_polls for insert
  with check (public.is_esc_staff());
create policy "Staff update monthly_polls"
  on public.monthly_polls for update
  using (public.is_esc_staff()) with check (public.is_esc_staff());
create policy "Admin delete monthly_polls"
  on public.monthly_polls for delete
  using (public.is_esc_admin());

create policy "Public read candidates of visible polls"
  on public.poll_candidates for select
  using (
    public.is_esc_staff()
    or exists (
      select 1 from public.monthly_polls p
      where p.id = poll_id and p.status in ('open', 'closed')
    )
  );
create policy "Staff write poll_candidates"
  on public.poll_candidates for insert
  with check (public.is_esc_staff());
create policy "Staff update poll_candidates"
  on public.poll_candidates for update
  using (public.is_esc_staff()) with check (public.is_esc_staff());
create policy "Admin delete poll_candidates"
  on public.poll_candidates for delete
  using (public.is_esc_admin());

-- poll_votes: intentionally NO public SELECT/INSERT/UPDATE/DELETE policies!
-- All voting and vote counting happens server-side using the service role key.

-- ============================================================================
-- PHASE 9: ESC WRAPPED (/wrapped)
-- ============================================================================

create table if not exists public.wrapped_editions (
  year int primary key,
  is_published boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.wrapped_editions enable row level security;

create policy "Public read published wrapped_editions"
  on public.wrapped_editions for select
  using (is_published = true or public.is_esc_staff());
create policy "Staff write wrapped_editions"
  on public.wrapped_editions for insert
  with check (public.is_esc_staff());
create policy "Staff update wrapped_editions"
  on public.wrapped_editions for update
  using (public.is_esc_staff()) with check (public.is_esc_staff());

-- ============================================================================
-- PHASE 10: MATCH DAY MODE (/live & /live/[id])
-- ============================================================================

create table if not exists public.live_matches (
  id uuid primary key default gen_random_uuid(),
  sport text not null default 'football',
  category text not null default 'boys' check (category in ('boys', 'girls', 'mixed')),
  home_team text not null default 'ENSIAS',
  away_team text not null,
  home_score int not null default 0,
  away_score int not null default 0,
  status text not null default 'upcoming' check (status in ('upcoming', 'live', 'finished')),
  period_label text not null default '1st Half',
  timer_seconds int not null default 0,
  timer_running boolean not null default false,
  timer_started_at timestamptz,
  last_events jsonb not null default '[]'::jsonb,
  kickoff_at timestamptz not null default now(),
  venue_fr text not null default 'Terrain extérieur ENSIAS',
  venue_en text not null default 'ENSIAS Outdoor Court',
  synced_to_results boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.live_matches enable row level security;

create policy "Public read live_matches"
  on public.live_matches for select
  using (true);
create policy "Staff insert live_matches"
  on public.live_matches for insert
  with check (public.is_esc_staff());
create policy "Staff update live_matches"
  on public.live_matches for update
  using (public.is_esc_staff()) with check (public.is_esc_staff());
create policy "Admin delete live_matches"
  on public.live_matches for delete
  using (public.is_esc_admin());

-- PostgREST grants for new tables
grant all on public.museum_mvps, public.museum_alumni, public.museum_memories,
  public.monthly_polls, public.poll_candidates, public.poll_votes,
  public.wrapped_editions, public.live_matches to service_role;
grant select, insert, update, delete on public.museum_mvps, public.museum_alumni, public.museum_memories,
  public.monthly_polls, public.poll_candidates,
  public.wrapped_editions, public.live_matches to anon, authenticated;
