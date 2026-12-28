"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import type { SportKey } from "@/lib/types";
import type { MuseumAlumni, MuseumMemory, MuseumMvp } from "@/lib/data/museum-server";
import type { LiveMatchRow } from "@/app/live/page";

// ============================================================================
// MUSEUM ADMIN PANEL (MVPs, Alumni with Consent, Memory Approvals)
// ============================================================================
export function MuseumAdminPanel() {
  const { pick } = useLanguage();
  const [mvps, setMvps] = useState<MuseumMvp[]>([]);
  const [alumni, setAlumni] = useState<MuseumAlumni[]>([]);
  const [memories, setMemories] = useState<MuseumMemory[]>([]);
  const [notice, setNotice] = useState("");

  // MVP form
  const [mvpName, setMvpName] = useState("");
  const [mvpSport, setMvpSport] = useState<SportKey>("volleyball");
  const [mvpMonth, setMvpMonth] = useState(new Date().toISOString().slice(0, 7));
  const [mvpStory, setMvpStory] = useState("");
  const [mvpRecord, setMvpRecord] = useState(false);

  // Alumni form
  const [alName, setAlName] = useState("");
  const [alPromo, setAlPromo] = useState("2023");
  const [alSport, setAlSport] = useState<SportKey>("football");
  const [alRole, setAlRole] = useState("");
  const [alLinkedin, setAlLinkedin] = useState("");
  const [alConsent, setAlConsent] = useState(false);

  const loadAll = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const [m1, m2, m3] = await Promise.all([
      supabase.from("museum_mvps").select("*").order("created_at", { ascending: false }),
      supabase.from("museum_alumni").select("*").order("created_at", { ascending: false }),
      supabase.from("museum_memories").select("*").order("created_at", { ascending: false }),
    ]);
    setMvps((m1.data ?? []) as MuseumMvp[]);
    setAlumni((m2.data ?? []) as MuseumAlumni[]);
    setMemories((m3.data ?? []) as MuseumMemory[]);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const addMvp = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const { error } = await supabase.from("museum_mvps").insert({
      player_name: mvpName.trim(),
      sport: mvpSport,
      month_year: mvpMonth.trim(),
      story_fr: mvpStory.trim(),
      story_en: mvpStory.trim(),
      is_record: mvpRecord,
      is_published: true,
    });
    if (error) {
      setNotice(error.message);
      return;
    }
    setMvpName("");
    setMvpStory("");
    setMvpRecord(false);
    setNotice(pick("MVP ajouté au musée.", "MVP added to museum."));
    await loadAll();
  };

  const addAlumni = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const { error } = await supabase.from("museum_alumni").insert({
      name: alName.trim(),
      promo_year: alPromo.trim(),
      sport: alSport,
      current_role_fr: alRole.trim(),
      current_role_en: alRole.trim(),
      linkedin_url: alLinkedin.trim() || null,
      consent_given: alConsent,
      is_published: true,
    });
    if (error) {
      setNotice(error.message);
      return;
    }
    setAlName("");
    setAlRole("");
    setAlLinkedin("");
    setAlConsent(false);
    setNotice(pick("Alumni enregistré.", "Alumni saved."));
    await loadAll();
  };

  const setMemoryStatus = async (id: string, status: "approved" | "rejected") => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    await supabase.from("museum_memories").update({ status }).eq("id", id);
    await loadAll();
  };

  if (!isSupabaseConfigured()) {
    return (
      <div className="border border-[#262523] bg-[#151517] p-6 text-sm text-[#A8A298]">
        {pick("Configurez Supabase dans .env.local pour gérer le Musée.", "Configure Supabase in .env.local to manage the Museum.")}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {notice && (
        <div className="border border-[#AF0305] bg-[#AF0305]/15 px-4 py-2 text-xs text-[#F3EFE6]">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Add MVP */}
        <form onSubmit={addMvp} className="border-2 border-[#262523] bg-[#151517] p-5 space-y-3">
          <h3 className="font-display text-2xl font-black uppercase text-[#F3EFE6]">
            {pick("Ajouter un MVP / Record", "Add MVP / Record")}
          </h3>
          <input
            required
            placeholder={pick("Nom du joueur", "Player name")}
            value={mvpName}
            onChange={(e) => setMvpName(e.target.value)}
            className="w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={mvpSport}
              onChange={(e) => setMvpSport(e.target.value as SportKey)}
              className="border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
            >
              {SPORTS_META.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.name_en}
                </option>
              ))}
            </select>
            <input
              value={mvpMonth}
              onChange={(e) => setMvpMonth(e.target.value)}
              placeholder="2026-12"
              className="border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
            />
          </div>
          <textarea
            rows={2}
            placeholder={pick("Courte histoire / stat", "Short story / stat")}
            value={mvpStory}
            onChange={(e) => setMvpStory(e.target.value)}
            className="w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
          />
          <label className="flex items-center gap-2 text-xs text-[#F3EFE6]">
            <input type="checkbox" checked={mvpRecord} onChange={(e) => setMvpRecord(e.target.checked)} className="accent-[#AF0305]" />
            {pick("Mettre en avant comme record du sport", "Highlight as sport record")}
          </label>
          <button type="submit" className="bg-[#AF0305] px-5 py-2 font-display text-xs font-black uppercase text-white">
            {pick("Publier MVP", "Publish MVP")}
          </button>
          <div className="pt-2 text-xs text-[#A8A298]">{mvps.length} MVP(s)</div>
        </form>

        {/* Add Alumni */}
        <form onSubmit={addAlumni} className="border-2 border-[#262523] bg-[#151517] p-5 space-y-3">
          <h3 className="font-display text-2xl font-black uppercase text-[#F3EFE6]">
            {pick("Ajouter un Ancien Eagle (Alumni)", "Add Alumni (Anciens Eagles)")}
          </h3>
          <input
            required
            placeholder={pick("Nom complet", "Full name")}
            value={alName}
            onChange={(e) => setAlName(e.target.value)}
            className="w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              value={alPromo}
              onChange={(e) => setAlPromo(e.target.value)}
              placeholder="2023"
              className="border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
            />
            <select
              value={alSport}
              onChange={(e) => setAlSport(e.target.value as SportKey)}
              className="border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
            >
              {SPORTS_META.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.name_en}
                </option>
              ))}
            </select>
          </div>
          <input
            placeholder={pick("Ce qu'il/elle fait aujourd'hui", "What they do now")}
            value={alRole}
            onChange={(e) => setAlRole(e.target.value)}
            className="w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
          />
          <input
            placeholder="LinkedIn URL (optional)"
            value={alLinkedin}
            onChange={(e) => setAlLinkedin(e.target.value)}
            className="w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
          />
          <label className="flex items-center gap-2 text-xs text-[#F3EFE6]">
            <input type="checkbox" checked={alConsent} onChange={(e) => setAlConsent(e.target.checked)} className="accent-[#AF0305]" />
            {pick("Consentement obtenu (obligatoire pour affichage public)", "Consent obtained (required to show publicly)")}
          </label>
          <button type="submit" className="bg-[#AF0305] px-5 py-2 font-display text-xs font-black uppercase text-white">
            {pick("Enregistrer Alumni", "Save Alumni")}
          </button>
          <div className="pt-2 text-xs text-[#A8A298]">{alumni.length} alumni</div>
        </form>
      </div>

      {/* Memories Inbox */}
      <div className="border-2 border-[#262523] bg-[#151517] p-5 space-y-4">
        <h3 className="font-display text-2xl font-black uppercase text-[#F3EFE6]">
          {pick("Souvenirs reçus", "Submitted Memories")} ({memories.length})
        </h3>
        {memories.length === 0 ? (
          <p className="text-xs text-[#A8A298]">{pick("Aucun souvenir en attente.", "No submitted memories yet.")}</p>
        ) : (
          <div className="space-y-3">
            {memories.map((mem) => (
              <div key={mem.id} className="flex flex-wrap items-center justify-between gap-4 border border-[#262523] bg-[#0B0B0C] p-4">
                <div className="max-w-xl space-y-1">
                  <div className="text-xs font-bold uppercase text-[#AF0305]">
                    {mem.sender_name} {mem.memory_year ? `• ${mem.memory_year}` : ""} • {mem.status.toUpperCase()}
                  </div>
                  <p className="text-sm text-[#F3EFE6]">{mem.story}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMemoryStatus(mem.id, "approved")}
                    className="bg-[#AF0305] px-3 py-1.5 text-xs font-bold uppercase text-white"
                  >
                    {pick("Approuver", "Approve")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMemoryStatus(mem.id, "rejected")}
                    className="border border-[#262523] px-3 py-1.5 text-xs font-bold uppercase text-[#A8A298]"
                  >
                    {pick("Refuser", "Reject")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// VOTE DU MOIS ADMIN PANEL
// ============================================================================
interface AdminPollRow {
  id: string;
  month_key: string;
  title_fr: string;
  title_en: string;
  status: "draft" | "open" | "closed";
  closes_at: string;
  results_visibility: "after_close" | "live";
  winner_published: boolean;
  candidates: Array<{
    id: string;
    player_name: string;
    sport: SportKey;
    reason_fr: string;
    reason_en: string;
    photo_url: string | null;
    votes: number | null;
  }>;
}

export function VoteAdminPanel() {
  const { pick } = useLanguage();
  const [polls, setPolls] = useState<AdminPollRow[]>([]);
  const [notice, setNotice] = useState("");
  const [monthKey, setMonthKey] = useState(new Date().toISOString().slice(0, 7));
  const [titleEn, setTitleEn] = useState("Player of the Month");
  const [closesAt, setClosesAt] = useState(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16));
  const [visibility, setVisibility] = useState<"after_close" | "live">("after_close");

  const [candPollId, setCandPollId] = useState("");
  const [candName, setCandName] = useState("");
  const [candSport, setCandSport] = useState<SportKey>("volleyball");
  const [candReason, setCandReason] = useState("");

  const loadPolls = useCallback(async () => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    const res = await fetch("/api/vote", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const json = await res.json();
    const list = (json.polls ?? []) as AdminPollRow[];
    setPolls(list);
    if (!candPollId && list[0]) setCandPollId(list[0].id);
  }, [candPollId]);

  useEffect(() => {
    loadPolls();
  }, [loadPolls]);

  const createPoll = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const { error } = await supabase.from("monthly_polls").insert({
      month_key: monthKey,
      title_fr: titleEn,
      title_en: titleEn,
      status: "draft",
      closes_at: new Date(closesAt).toISOString(),
      results_visibility: visibility,
    });
    if (error) {
      setNotice(error.message);
      return;
    }
    setNotice(pick("Sondage créé.", "Poll created."));
    await loadPolls();
  };

  const addCandidate = async (e: FormEvent) => {
    e.preventDefault();
    if (!candPollId) return;
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    await supabase.from("poll_candidates").insert({
      poll_id: candPollId,
      player_name: candName.trim(),
      sport: candSport,
      reason_fr: candReason.trim(),
      reason_en: candReason.trim(),
    });
    setCandName("");
    setCandReason("");
    await loadPolls();
  };

  const setPollStatus = async (pollId: string, status: "draft" | "open" | "closed") => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    await supabase.from("monthly_polls").update({ status }).eq("id", pollId);
    await loadPolls();
  };

  const publishWinner = async (poll: AdminPollRow) => {
    const supabase = createBrowserSupabase();
    if (!supabase || poll.candidates.length === 0) return;
    const winner = poll.candidates
      .slice()
      .sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0))[0];
    if (!winner) return;

    await supabase.from("museum_mvps").insert({
      player_name: winner.player_name,
      sport: winner.sport,
      month_year: poll.month_key,
      role_label_fr: "Joueur du Mois",
      role_label_en: "Player of the Month",
      story_fr: winner.reason_fr,
      story_en: winner.reason_en,
      photo_url: winner.photo_url,
      is_published: true,
    });
    await supabase.from("monthly_polls").update({ winner_published: true, status: "closed" }).eq("id", poll.id);
    setNotice(pick(`Gagnant publié au musée : ${winner.player_name}`, `Winner published to museum: ${winner.player_name}`));
    await loadPolls();
  };

  return (
    <div className="space-y-8">
      {notice && (
        <div className="border border-[#AF0305] bg-[#AF0305]/15 px-4 py-2 text-xs text-[#F3EFE6]">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={createPoll} className="border-2 border-[#262523] bg-[#151517] p-5 space-y-3">
          <h3 className="font-display text-2xl font-black uppercase text-[#F3EFE6]">
            {pick("Créer un vote mensuel", "Create Monthly Poll")}
          </h3>
          <input value={monthKey} onChange={(e) => setMonthKey(e.target.value)} placeholder="2026-12" className="w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]" />
          <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="Title" className="w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]" />
          <input type="datetime-local" value={closesAt} onChange={(e) => setClosesAt(e.target.value)} className="w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]" />
          <select value={visibility} onChange={(e) => setVisibility(e.target.value as "after_close" | "live")} className="w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]">
            <option value="after_close">{pick("Cacher les totaux jusqu'à clôture", "Hide totals until closed")}</option>
            <option value="live">{pick("Afficher les totaux en direct", "Show totals live")}</option>
          </select>
          <button type="submit" className="bg-[#AF0305] px-5 py-2 font-display text-xs font-black uppercase text-white">
            {pick("Créer le sondage", "Create Poll")}
          </button>
        </form>

        <form onSubmit={addCandidate} className="border-2 border-[#262523] bg-[#151517] p-5 space-y-3">
          <h3 className="font-display text-2xl font-black uppercase text-[#F3EFE6]">
            {pick("Ajouter un candidat", "Add Candidate")}
          </h3>
          <select value={candPollId} onChange={(e) => setCandPollId(e.target.value)} className="w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]">
            {polls.map((p) => (
              <option key={p.id} value={p.id}>{p.month_key} — {p.title_en}</option>
            ))}
          </select>
          <input required value={candName} onChange={(e) => setCandName(e.target.value)} placeholder={pick("Nom du joueur", "Player name")} className="w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]" />
          <select value={candSport} onChange={(e) => setCandSport(e.target.value as SportKey)} className="w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]">
            {SPORTS_META.map((s) => (
              <option key={s.key} value={s.key}>{s.name_en}</option>
            ))}
          </select>
          <input value={candReason} onChange={(e) => setCandReason(e.target.value)} placeholder={pick("Courte raison", "Short reason")} className="w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]" />
          <button type="submit" className="bg-[#AF0305] px-5 py-2 font-display text-xs font-black uppercase text-white">
            {pick("Ajouter", "Add")}
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {polls.map((poll) => (
          <div key={poll.id} className="border-2 border-[#262523] bg-[#151517] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase text-[#AF0305]">{poll.month_key} • {poll.status.toUpperCase()}</div>
                <h4 className="font-display text-2xl font-black uppercase text-[#F3EFE6]">{poll.title_en}</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setPollStatus(poll.id, "open")} className="bg-[#AF0305] px-3 py-1.5 text-xs font-bold uppercase text-white">{pick("Ouvrir", "Open")}</button>
                <button type="button" onClick={() => setPollStatus(poll.id, "closed")} className="border border-[#262523] px-3 py-1.5 text-xs font-bold uppercase text-[#F3EFE6]">{pick("Fermer", "Close")}</button>
                <button type="button" onClick={() => publishWinner(poll)} className="border border-[#AF0305] px-3 py-1.5 text-xs font-bold uppercase text-[#AF0305] hover:bg-[#AF0305] hover:text-white">
                  {pick("Publier le gagnant", "Publish Winner")}
                </button>
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {poll.candidates.map((c) => (
                <div key={c.id} className="flex items-center justify-between border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-xs">
                  <span>{c.player_name} ({c.sport})</span>
                  <strong className="font-display text-base text-[#AF0305]">{c.votes ?? 0}</strong>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// LIVE SCOREKEEPER + WRAPPED PUBLISH SWITCH
// ============================================================================
export function LiveAndWrappedAdminPanel() {
  const { pick } = useLanguage();
  const [matches, setMatches] = useState<LiveMatchRow[]>([]);
  const [wrappedYear, setWrappedYear] = useState(new Date().getFullYear());
  const [wrappedPublished, setWrappedPublished] = useState(false);
  const [homeTeam, setHomeTeam] = useState("ENSIAS");
  const [awayTeam, setAwayTeam] = useState("");
  const [sport, setSport] = useState<SportKey>("basketball");
  const [notice, setNotice] = useState("");

  const loadAll = useCallback(async () => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const [mRes, wRes] = await Promise.all([
      supabase.from("live_matches").select("*").order("created_at", { ascending: false }),
      supabase.from("wrapped_editions").select("*").eq("year", wrappedYear).maybeSingle(),
    ]);
    setMatches((mRes.data ?? []) as LiveMatchRow[]);
    setWrappedPublished(Boolean(wRes.data?.is_published));
  }, [wrappedYear]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const createMatch = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    await supabase.from("live_matches").insert({
      home_team: homeTeam.trim() || "ENSIAS",
      away_team: awayTeam.trim(),
      sport,
      status: "upcoming",
      period_label: "1st Half",
      timer_seconds: 0,
      timer_running: false,
      kickoff_at: new Date().toISOString(),
    });
    setAwayTeam("");
    await loadAll();
  };

  const adjustScore = async (m: LiveMatchRow, side: "home" | "away", delta: number) => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const nextHome = side === "home" ? Math.max(0, m.home_score + delta) : m.home_score;
    const nextAway = side === "away" ? Math.max(0, m.away_score + delta) : m.away_score;
    const label = delta > 0 ? `+${delta} ${side === "home" ? m.home_team : m.away_team}` : `Score adjusted`;
    const events = [...(m.last_events ?? []), { time: `${Math.floor(m.timer_seconds / 60)}'`, label }].slice(-8);
    await supabase
      .from("live_matches")
      .update({ home_score: nextHome, away_score: nextAway, status: "live", last_events: events })
      .eq("id", m.id);
    await loadAll();
  };

  const toggleTimer = async (m: LiveMatchRow) => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    if (m.timer_running && m.timer_started_at) {
      const elapsed = Math.floor((Date.now() - new Date(m.timer_started_at).getTime()) / 1000);
      await supabase
        .from("live_matches")
        .update({ timer_running: false, timer_seconds: m.timer_seconds + Math.max(0, elapsed), timer_started_at: null })
        .eq("id", m.id);
    } else {
      await supabase
        .from("live_matches")
        .update({ timer_running: true, status: "live", timer_started_at: new Date().toISOString() })
        .eq("id", m.id);
    }
    await loadAll();
  };

  const finishMatch = async (m: LiveMatchRow) => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    await supabase.from("live_matches").update({ status: "finished", timer_running: false, synced_to_results: true }).eq("id", m.id);

    const outcome = m.home_score > m.away_score ? "win" : m.home_score < m.away_score ? "loss" : "draw";
    await supabase.from("match_results").insert({
      sport: m.sport,
      category: m.category,
      competition_fr: "Match Officiel",
      competition_en: "Official Match",
      opponent: m.away_team,
      esc_score: String(m.home_score),
      opponent_score: String(m.away_score),
      outcome,
      played_at: new Date().toISOString().slice(0, 10),
      summary_fr: `Score final enregistré depuis le mode Live (${m.home_team} ${m.home_score}–${m.away_score} ${m.away_team}).`,
      summary_en: `Final score synced from Live mode (${m.home_team} ${m.home_score}–${m.away_score} ${m.away_team}).`,
      is_published: true,
    });
    setNotice(pick("Match terminé et ajouté automatiquement dans /results.", "Match finished and synced to /results."));
    await loadAll();
  };

  const toggleWrapped = async () => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const next = !wrappedPublished;
    await supabase.from("wrapped_editions").upsert({
      year: wrappedYear,
      is_published: next,
      updated_at: new Date().toISOString(),
    });
    setWrappedPublished(next);
    setNotice(next ? `ESC Wrapped ${wrappedYear} PUBLISHED` : `ESC Wrapped ${wrappedYear} hidden`);
  };

  return (
    <div className="space-y-8">
      {notice && (
        <div className="border border-[#AF0305] bg-[#AF0305]/15 px-4 py-2 text-xs text-[#F3EFE6]">
          {notice}
        </div>
      )}

      {/* Wrapped Publish Switch */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-2 border-[#262523] bg-[#151517] p-5">
        <div className="flex items-center gap-3">
          <span className="font-display text-2xl font-black uppercase text-[#F3EFE6]">ESC Wrapped</span>
          <input
            type="number"
            value={wrappedYear}
            onChange={(e) => setWrappedYear(Number(e.target.value))}
            className="w-24 border border-[#262523] bg-[#0B0B0C] px-2.5 py-1.5 text-sm text-[#F3EFE6]"
          />
        </div>
        <button
          type="button"
          onClick={toggleWrapped}
          className={`px-5 py-2.5 font-display text-xs font-black uppercase tracking-wider ${
            wrappedPublished ? "bg-[#AF0305] text-white" : "border border-[#262523] bg-[#0B0B0C] text-[#F3EFE6]"
          }`}
        >
          {wrappedPublished ? pick("PUBLIÉ — Cliquer pour masquer", "PUBLISHED — Click to hide") : pick("BROUILLON — Publier Wrapped", "DRAFT — Publish Wrapped")}
        </button>
      </div>

      {/* Create Match */}
      <form onSubmit={createMatch} className="grid gap-3 border-2 border-[#262523] bg-[#151517] p-5 sm:grid-cols-4">
        <input value={homeTeam} onChange={(e) => setHomeTeam(e.target.value)} placeholder="Home team" className="border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]" />
        <input required value={awayTeam} onChange={(e) => setAwayTeam(e.target.value)} placeholder="Opponent" className="border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]" />
        <select value={sport} onChange={(e) => setSport(e.target.value as SportKey)} className="border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]">
          {SPORTS_META.map((s) => (
            <option key={s.key} value={s.key}>{s.name_en}</option>
          ))}
        </select>
        <button type="submit" className="bg-[#AF0305] px-4 py-2 font-display text-xs font-black uppercase text-white">
          + {pick("Nouveau match live", "New live match")}
        </button>
      </form>

      {/* Mobile-friendly Scorekeeper cards */}
      <div className="space-y-4">
        {matches.map((m) => (
          <div key={m.id} className="border-2 border-[#AF0305] bg-[#151517] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-xs font-black uppercase tracking-widest text-[#AF0305]">
                {m.sport} • {m.status.toUpperCase()}
              </span>
              <a href={`/live/${m.id}`} target="_blank" rel="noopener noreferrer" className="text-xs font-bold uppercase text-[#F3EFE6] underline">
                {pick("Ouvrir grand écran ↗", "Open big screen ↗")}
              </a>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="border border-[#262523] bg-[#0B0B0C] p-4 text-center space-y-3">
                <div className="font-display text-xl font-black uppercase">{m.home_team}</div>
                <div className="font-display text-5xl font-black text-[#AF0305]">{m.home_score}</div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => adjustScore(m, "home", -1)} className="border border-[#262523] py-3 text-lg font-black">−1</button>
                  <button type="button" onClick={() => adjustScore(m, "home", 1)} className="bg-[#AF0305] py-3 text-lg font-black text-white">+1</button>
                </div>
              </div>

              <div className="border border-[#262523] bg-[#0B0B0C] p-4 text-center space-y-3">
                <div className="font-display text-xl font-black uppercase">{m.away_team}</div>
                <div className="font-display text-5xl font-black text-[#AF0305]">{m.away_score}</div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => adjustScore(m, "away", -1)} className="border border-[#262523] py-3 text-lg font-black">−1</button>
                  <button type="button" onClick={() => adjustScore(m, "away", 1)} className="bg-[#AF0305] py-3 text-lg font-black text-white">+1</button>
                </div>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => toggleTimer(m)} className="border border-[#F3EFE6]/40 py-3 font-display text-sm font-black uppercase text-[#F3EFE6]">
                {m.timer_running ? pick("Pause Chrono", "Stop Timer") : pick("Lancer Chrono", "Start Timer")}
              </button>
              <button type="button" onClick={() => finishMatch(m)} disabled={m.status === "finished"} className="bg-[#F3EFE6] py-3 font-display text-sm font-black uppercase text-[#0B0B0C] disabled:opacity-50">
                {m.status === "finished" ? pick("Terminé ✓", "Finished ✓") : pick("Terminer → /results", "Finish → /results")}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
