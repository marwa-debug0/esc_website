"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SportKey } from "@/lib/types";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { PageHero } from "@/components/ui/PageHero";
import { EagleMark, SportMark } from "@/components/ui/Marks";

export interface LiveMatchRow {
  id: string;
  sport: SportKey | "all";
  category: "boys" | "girls" | "mixed";
  home_team: string;
  away_team: string;
  home_score: number;
  away_score: number;
  status: "upcoming" | "live" | "finished";
  period_label: string;
  timer_seconds: number;
  timer_running: boolean;
  timer_started_at: string | null;
  last_events: Array<{ time: string; label: string }>;
  kickoff_at: string;
  venue_fr: string;
  venue_en: string;
  synced_to_results?: boolean;
}

export default function LiveMatchesPage() {
  const { locale, pick } = useLanguage();
  const [matches, setMatches] = useState<LiveMatchRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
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
        .order("kickoff_at", { ascending: false })
        .limit(20);
      setMatches((data ?? []) as LiveMatchRow[]);
      setLoading(false);
    };
    load();
    const id = setInterval(load, 10000);
    return () => clearInterval(id);
  }, []);

  return (
    <div>
      <PageHero
        eyebrow={pick("JOUR DE MATCH", "MATCH DAY MODE")}
        title={pick("Matchs en Direct", "Live Scoreboards")}
        subtitle={pick(
          "Sélectionne une rencontre pour ouvrir l'affichage grand écran lisible à 10 mètres.",
          "Pick a match to open the high-contrast big-screen scoreboard readable from 10 meters."
        )}
        stamp="ENSIAS LIVE"
      />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {loading ? (
          <p className="text-sm text-[#A8A298]">{pick("Chargement...", "Loading...")}</p>
        ) : matches.length === 0 ? (
          <div className="border-2 border-dashed border-[#262523] bg-[#141416] p-10 text-center space-y-2">
            <EagleMark className="mx-auto h-10 w-12 opacity-70" />
            <h2 className="font-display text-3xl font-black uppercase text-[#F3EFE6]">
              {pick("Aucun match programmé aujourd'hui", "No matches scheduled right now")}
            </h2>
            <p className="text-sm text-[#A8A298]">
              {pick(
                "Les matchs créés depuis /admin → Live & Scorekeeper apparaîtront ici automatiquement.",
                "Matches created from /admin → Live & Scorekeeper will appear here automatically."
              )}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {matches.map((m) => (
              <Link
                key={m.id}
                href={`/live/${m.id}`}
                className="block border-2 border-[#262523] bg-[#151517] p-6 transition-colors hover:border-[#AF0305]"
              >
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest">
                  <span className="flex items-center gap-1.5 text-[#A8A298]">
                    <SportMark sport={m.sport} className="h-4 w-4 text-[#AF0305]" />
                    {getSportLabel(m.sport, locale)}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 ${
                      m.status === "live"
                        ? "bg-[#AF0305] text-white"
                        : m.status === "finished"
                          ? "bg-[#262523] text-[#F3EFE6]"
                          : "border border-[#262523] text-[#A8A298]"
                    }`}
                  >
                    {m.status.toUpperCase()}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-4">
                  <div className="font-display text-2xl font-black uppercase text-[#F3EFE6]">
                    {m.home_team}
                  </div>
                  <div className="font-display text-4xl font-black text-[#AF0305]">
                    {m.home_score} – {m.away_score}
                  </div>
                  <div className="font-display text-2xl font-black uppercase text-[#F3EFE6]">
                    {m.away_team}
                  </div>
                </div>

                <div className="mt-4 text-xs text-[#A8A298]">
                  {m.period_label} · {pick(m.venue_fr, m.venue_en)}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
