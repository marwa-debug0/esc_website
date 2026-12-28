import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServiceRoleSupabase, getAuthenticatedStaff } from "@/lib/supabase/admin-server";
import { createServerSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const RATE_LIMIT_MAP = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = RATE_LIMIT_MAP.get(ip);
  if (!entry || now > entry.resetAt) {
    RATE_LIMIT_MAP.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  if (entry.count >= 10) return true;
  entry.count += 1;
  return false;
}

function computeVoterHash(ip: string, userAgent: string, pollId: string): string {
  const secret =
    process.env.VOTE_HASH_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "esc-local-vote-secret";
  return crypto
    .createHash("sha256")
    .update(`${ip}|${userAgent}|${secret}|${pollId}`)
    .digest("hex");
}

export async function GET(req: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ polls: [] });
  }

  const staff = await getAuthenticatedStaff(req);
  const service = createServiceRoleSupabase();
  const reader = service ?? (await createServerSupabase());
  if (!reader) return NextResponse.json({ polls: [] });

  let pollQuery = reader
    .from("monthly_polls")
    .select("*")
    .order("created_at", { ascending: false });

  if (!staff) {
    pollQuery = pollQuery.in("status", ["open", "closed"]);
  }

  const { data: polls, error } = await pollQuery;
  if (error || !polls) {
    return NextResponse.json({ polls: [] });
  }

  const cookieStore = await cookies();
  const results = await Promise.all(
    polls.map(async (poll) => {
      const { data: candidates } = await reader
        .from("poll_candidates")
        .select("*")
        .eq("poll_id", poll.id)
        .order("created_at", { ascending: true });

      const showTotals =
        Boolean(staff) || poll.status === "closed" || poll.results_visibility === "live";

      const totals: Record<string, number> = {};
      if (showTotals && service) {
        const { data: voteRows } = await service
          .from("poll_votes")
          .select("candidate_id")
          .eq("poll_id", poll.id);
        for (const row of voteRows ?? []) {
          totals[row.candidate_id] = (totals[row.candidate_id] ?? 0) + 1;
        }
      }

      const hasVotedCookie = cookieStore.get(`esc_voted_${poll.id}`)?.value === "1";

      return {
        ...poll,
        candidates: (candidates ?? []).map((c) => ({
          ...c,
          votes: showTotals ? totals[c.id] ?? 0 : null,
        })),
        showTotals,
        hasVoted: hasVotedCookie,
      };
    })
  );

  return NextResponse.json({ polls: results });
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute." },
      { status: 429 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Voting requires Supabase configuration." },
      { status: 503 }
    );
  }

  const service = createServiceRoleSupabase();
  if (!service) {
    return NextResponse.json(
      { error: "Server voting key (SUPABASE_SERVICE_ROLE_KEY) is not configured." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const pollId = String(body.poll_id || "").trim();
    const candidateId = String(body.candidate_id || "").trim();
    if (!pollId || !candidateId) {
      return NextResponse.json({ error: "Missing poll_id or candidate_id." }, { status: 400 });
    }

    const cookieStore = await cookies();
    if (cookieStore.get(`esc_voted_${pollId}`)?.value === "1") {
      return NextResponse.json({ error: "You have already voted in this poll." }, { status: 409 });
    }

    const { data: poll } = await service
      .from("monthly_polls")
      .select("id, status, closes_at")
      .eq("id", pollId)
      .maybeSingle();

    if (!poll || poll.status !== "open") {
      return NextResponse.json({ error: "This poll is not open for voting." }, { status: 400 });
    }

    if (poll.closes_at && new Date(poll.closes_at).getTime() <= Date.now()) {
      return NextResponse.json({ error: "This poll has closed." }, { status: 400 });
    }

    const userAgent = req.headers.get("user-agent") || "unknown";
    const voterHash = computeVoterHash(ip, userAgent, pollId);

    const { error: insertErr } = await service.from("poll_votes").insert({
      poll_id: pollId,
      candidate_id: candidateId,
      voter_hash: voterHash,
    });

    if (insertErr) {
      if (insertErr.code === "23505") {
        return NextResponse.json({ error: "You have already voted in this poll." }, { status: 409 });
      }
      return NextResponse.json({ error: insertErr.message }, { status: 500 });
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set(`esc_voted_${pollId}`, "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 60,
      path: "/",
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
