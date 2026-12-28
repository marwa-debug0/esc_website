# ENSIAS Sports Club (ESC) Website

Student-run sports club website for ENSIAS (Rabat, Morocco), built with Next.js 15 (App Router), TypeScript, Tailwind CSS v4, GSAP, and optional Supabase.

## Player of the Month Voting Security Note
The `/vote` feature allows unauthenticated students to vote once per poll. To prevent casual duplicate voting, the server route (`/api/vote`) enforces:
1. A server-side `voter_hash` (`SHA-256` of IP + User-Agent + server secret + poll ID) stored with a `UNIQUE (poll_id, voter_hash)` constraint in `public.poll_votes`.
2. An `HttpOnly` cookie check (`esc_voted_<poll_id>`).
3. Basic per-IP rate limiting on the vote endpoint.
4. No public read/write policies on `public.poll_votes` — all inserts and vote totals happen server-side via the service role key.

**Important:** This protects against casual abuse, not a determined attacker (who can rotate IPs, browsers, or headers).

## Setup
1. Copy `.env.example` to `.env.local` and fill in your Supabase keys (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPER_ADMIN_EMAILS`).
2. Run `supabase/schema.sql`, then `supabase/migrations/20261228_esc_phases_5_10.sql` in the Supabase SQL Editor.
3. Optional: set `NEXT_PUBLIC_CLUB_WHATSAPP` (real WhatsApp link) and `VOTE_HASH_SECRET`.
