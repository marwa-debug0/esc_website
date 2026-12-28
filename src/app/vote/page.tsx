"use client";

import { useCallback, useEffect, useState } from "react";
import type { SportKey } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { PageHero } from "@/components/ui/PageHero";
import { EagleMark, SportMark } from "@/components/ui/Marks";

interface PollCandidate {
  id: string;
  poll_id: string;
  player_name: string;
  sport: SportKey | "all";
  reason_fr: string;
  reason_en: string;
  photo_url: string | null;
  votes: number | null;
}

interface PublicPoll {
  id: string;
  month_key: string;
  title_fr: string;
  title_en: string;
  status: "draft" | "open" | "closed";
  closes_at: string;
  results_visibility: "after_close" | "live";
  showTotals: boolean;
  hasVoted: boolean;
  candidates: PollCandidate[];
}

function useCountdownText(targetIso: string | undefined) {
  const [text, setText] = useState("");
  useEffect(() => {
    if (!targetIso) return;
    const tick = () => {
      const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
      if (diff <= 0) {
        setText("0d 0h 0m");
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      setText(`${d}d ${h}h ${m}m`);
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [targetIso]);
  return text;
}

export default function VotePage() {
  const { locale, pick } = useLanguage();
  const [polls, setPolls] = useState<PublicPoll[]>([]);
  const [loading, setLoading] = useState(true);
  const [votingId, setVotingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadPolls = useCallback(async () => {
    try {
      const res = await fetch("/api/vote");
      const json = await res.json();
      setPolls(Array.isArray(json.polls) ? json.polls : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPolls();
  }, [loadPolls]);

  const activePoll = polls[0] ?? null;
  const countdown = useCountdownText(activePoll?.closes_at);

  const handleVote = async (pollId: string, candidateId: string) => {
    setVotingId(candidateId);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ poll_id: pollId, candidate_id: candidateId }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || pick("Impossible de voter.", "Could not submit vote."));
        return;
      }
      setMessage(pick("Merci pour ton vote !", "Thank you for voting!"));
      await loadPolls();
    } finally {
      setVotingId(null);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow={pick("VOTE DE LA COMMUNAUTÉ", "COMMUNITY VOTE")}
        title={pick("Joueur du Mois", "Player of the Month")}
        subtitle={pick(
          "Soutiens l'athlète qui a marqué le terrain ce mois-ci. Un vote par personne.",
          "Back the student who owned the court this month. One vote per person."
        )}
        stamp="ENSIAS T3ICH"
      />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 space-y-10">
        {loading ? (
          <p className="text-sm text-[#A8A298]">{pick("Chargement...", "Loading...")}</p>
        ) : !activePoll ? (
          <div className="border-2 border-dashed border-[#262523] bg-[#141416] p-10 text-center space-y-2">
            <EagleMark className="mx-auto h-10 w-12 opacity-70" />
            <h2 className="font-display text-3xl font-black uppercase text-[#F3EFE6]">
              {pick("Aucun vote ouvert pour l'instant", "No poll open right now")}
            </h2>
            <p className="text-sm text-[#A8A298]">
              {pick(
                "Le prochain vote du Joueur du Mois sera ouvert depuis le tableau de bord ESC.",
                "The next Player of the Month poll will appear here once opened by the board."
              )}
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#262523] pb-5">
              <div>
                <span className="inline-block bg-[#AF0305] px-2.5 py-0.5 font-display text-xs font-black uppercase tracking-widest text-white">
                  {activePoll.month_key} • {activePoll.status.toUpperCase()}
                </span>
                <h2 className="mt-2 font-display text-4xl font-black italic uppercase text-[#F3EFE6]">
                  {pick(activePoll.title_fr, activePoll.title_en)}
                </h2>
              </div>
              {activePoll.status === "open" && countdown && (
                <div className="border border-[#262523] bg-[#151517] px-4 py-2 text-right">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#AF0305]">
                    {pick("Clôture dans", "Closes in")}
                  </div>
                  <div className="font-display text-2xl font-black text-[#F3EFE6]">{countdown}</div>
                </div>
              )}
            </div>

            {message && (
              <div className="border-2 border-[#AF0305] bg-[#AF0305]/15 p-4 text-sm font-semibold text-[#F3EFE6]">
                {message}
              </div>
            )}
            {error && (
              <div className="border border-[#AF0305] bg-[#0B0B0C] p-4 text-sm text-[#F3EFE6]">
                {error}
              </div>
            )}

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {activePoll.candidates.map((cand) => (
                <article
                  key={cand.id}
                  className="flex flex-col justify-between border-2 border-[#262523] bg-[#151517] p-5 space-y-4"
                >
                  <div className="space-y-3">
                    <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#262523] bg-[#0B0B0C]">
                      {cand.photo_url ? (
                        <img
                          src={cand.photo_url}
                          alt={cand.player_name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <EagleMark className="h-10 w-12 opacity-60" />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-[#AF0305]">
                      <SportMark sport={cand.sport} className="h-4 w-4" />
                      <span>{getSportLabel(cand.sport, locale)}</span>
                    </div>
                    <h3 className="font-display text-3xl font-black uppercase text-[#F3EFE6]">
                      {cand.player_name}
                    </h3>
                    <p className="text-sm text-[#A8A298]">
                      {pick(cand.reason_fr, cand.reason_en)}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-[#262523]">
                    {activePoll.showTotals && cand.votes !== null && (
                      <div className="flex items-center justify-between text-xs font-bold uppercase text-[#F3EFE6]">
                        <span>{pick("Votes", "Votes")}</span>
                        <span className="font-display text-xl text-[#AF0305]">{cand.votes}</span>
                      </div>
                    )}

                    {activePoll.status === "open" && !activePoll.hasVoted ? (
                      <button
                        type="button"
                        disabled={votingId !== null}
                        onClick={() => handleVote(activePoll.id, cand.id)}
                        className="w-full rounded-full bg-[#AF0305] py-3 font-display text-sm font-black uppercase tracking-wider text-white hover:bg-[#D61F22] disabled:opacity-60"
                      >
                        {votingId === cand.id ? "..." : pick("Voter", "Vote")}
                      </button>
                    ) : activePoll.hasVoted ? (
                      <div className="text-center text-xs font-bold uppercase tracking-wider text-[#A8A298]">
                        {pick("Vote enregistré ✓", "Vote recorded ✓")}
                      </div>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
