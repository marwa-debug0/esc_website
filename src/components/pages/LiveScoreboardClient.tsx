"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { EagleMark, SportMark } from "@/components/ui/Marks";
import type { LiveMatchRow } from "@/app/live/page";

function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function LiveScoreboardClient({ matchId }: { matchId: string }) {
  const { locale, pick } = useLanguage();
  const rootRef = useRef<HTMLDivElement>(null);
  const [match, setMatch] = useState<LiveMatchRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [displaySeconds, setDisplaySeconds] = useState(0);
  const [joinUrl, setJoinUrl] = useState("https://ensias-sports-club.vercel.app/join");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setJoinUrl(`${window.location.origin}/join`);
    }
  }, []);

  const fetchMatch = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    const supabase = createBrowserSupabase();
    if (!supabase) {
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from("live_matches")
      .select("*")
      .eq("id", matchId)
      .maybeSingle();
    if (data) setMatch(data as LiveMatchRow);
    setLoading(false);
  }, [matchId]);

  // Realtime if Supabase configured + 10-second polling fallback
  useEffect(() => {
    fetchMatch();
    const poll = setInterval(fetchMatch, 10000);

    const supabase = createBrowserSupabase();
    const channel = supabase
      ? supabase
          .channel(`live_match_${matchId}`)
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "live_matches", filter: `id=eq.${matchId}` },
            (payload) => {
              if (payload.new) setMatch(payload.new as LiveMatchRow);
            }
          )
          .subscribe()
      : null;

    return () => {
      clearInterval(poll);
      if (supabase && channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [matchId, fetchMatch]);

  // Smooth local clock when timer is running
  useEffect(() => {
    if (!match) return;
    const calc = () => {
      if (match.timer_running && match.timer_started_at) {
        const elapsed = (Date.now() - new Date(match.timer_started_at).getTime()) / 1000;
        setDisplaySeconds(match.timer_seconds + Math.max(0, elapsed));
      } else {
        setDisplaySeconds(match.timer_seconds);
      }
    };
    calc();
    if (!match.timer_running) return;
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [match]);

  const enterFullscreen = async () => {
    if (!rootRef.current) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
    } else {
      await rootRef.current.requestFullscreen().catch(() => {});
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#0B0B0C] text-[#F3EFE6]">
        {pick("Chargement du score...", "Loading scoreboard...")}
      </div>
    );
  }

  if (!match) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-black uppercase text-[#F3EFE6]">
          {pick("Match introuvable", "Match not found")}
        </h1>
        <Link
          href="/live"
          className="inline-block rounded-full bg-[#AF0305] px-6 py-2.5 text-xs font-bold uppercase text-white"
        >
          ← {pick("Retour aux matchs", "Back to matches")}
        </Link>
      </div>
    );
  }

  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(joinUrl)}&bgcolor=F3EFE6&color=0B0B0C`;

  return (
    <div
      ref={rootRef}
      className="flex min-h-screen flex-col justify-between bg-[#0B0B0C] p-6 text-[#F3EFE6] sm:p-10"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#262523] pb-5">
        <div className="flex items-center gap-4">
          <EagleMark className="h-9 w-10" />
          <div>
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-[#AF0305]">
              <SportMark sport={match.sport} className="h-5 w-5" />
              <span>{getSportLabel(match.sport, locale)}</span>
              <span>•</span>
              <span>{match.status.toUpperCase()}</span>
            </div>
            <div className="text-sm text-[#A8A298]">{pick(match.venue_fr, match.venue_en)}</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={enterFullscreen}
            className="rounded-full border-2 border-[#F3EFE6] px-5 py-2 font-display text-xs font-black uppercase tracking-wider text-[#F3EFE6] hover:bg-[#F3EFE6] hover:text-[#0B0B0C]"
          >
            {pick("Plein écran", "Fullscreen")}
          </button>
          <Link
            href="/live"
            className="rounded-full border border-[#262523] px-4 py-2 text-xs font-bold uppercase text-[#A8A298] hover:text-[#F3EFE6]"
          >
            ← {pick("Tous les matchs", "All matches")}
          </Link>
        </div>
      </div>

      {/* Main High-Contrast Big Scoreboard (readable from 10m) */}
      <div className="my-auto py-10">
        <div className="grid items-center gap-8 text-center md:grid-cols-3">
          <div className="space-y-4">
            <img src="/esc-logo.svg" alt={match.home_team} className="mx-auto h-16 w-auto" />
            <h1 className="font-display text-5xl font-black uppercase text-[#F3EFE6] lg:text-6xl">
              {match.home_team}
            </h1>
          </div>

          <div className="space-y-4">
            <div className="inline-block bg-[#AF0305] px-5 py-1.5 font-display text-lg font-black uppercase tracking-[0.2em] text-white">
              {match.period_label} · {formatTimer(displaySeconds)}
            </div>
            <div className="font-display text-[6rem] font-black leading-none tracking-tight text-[#F3EFE6] sm:text-[9rem] lg:text-[12rem]">
              {match.home_score}
              <span className="mx-4 text-[#AF0305]">–</span>
              {match.away_score}
            </div>
          </div>

          <div className="space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#F3EFE6]/40 font-display text-2xl font-black uppercase">
              {match.away_team.slice(0, 3)}
            </div>
            <h2 className="font-display text-5xl font-black uppercase text-[#F3EFE6] lg:text-6xl">
              {match.away_team}
            </h2>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Last Events + QR Code to /join */}
      <div className="grid items-end gap-6 border-t border-[#262523] pt-6 md:grid-cols-12">
        <div className="md:col-span-9 space-y-2">
          <div className="font-display text-xs font-black uppercase tracking-[0.2em] text-[#AF0305]">
            {pick("Dernières actions", "Last events")}
          </div>
          {Array.isArray(match.last_events) && match.last_events.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {match.last_events.slice(-4).reverse().map((ev, idx) => (
                <span
                  key={idx}
                  className="border border-[#262523] bg-[#151517] px-3.5 py-2 text-sm font-semibold text-[#F3EFE6]"
                >
                  <strong className="text-[#AF0305]">{ev.time}</strong> — {ev.label}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#A8A298]">
              {pick("En attente du coup d'envoi.", "Waiting for action updates.")}
            </p>
          )}
        </div>

        <div className="flex items-center gap-4 md:col-span-3 md:justify-end">
          <div className="text-right">
            <div className="font-display text-sm font-black uppercase text-[#F3EFE6]">
              {pick("Rejoins ESC", "Join ESC")}
            </div>
            <div className="text-xs text-[#A8A298]">/join</div>
          </div>
          <img
            src={qrSrc}
            alt="QR code to /join"
            className="h-24 w-24 border-4 border-[#F3EFE6] bg-[#F3EFE6]"
          />
        </div>
      </div>
    </div>
  );
}
