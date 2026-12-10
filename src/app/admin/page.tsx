"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { AdminRole } from "@/lib/types";
import { SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  adminDeleteRecord,
  adminFetchAll,
  adminUpsertRecord,
} from "@/lib/data/repository";
import { getInitialSeedState, type DemoStoreState } from "@/lib/data/demo-store";
import { AdminEditorPanel, type AdminFieldDef } from "@/components/admin/AdminEditorPanel";
import { TriangleBullet } from "@/components/ui/Marks";

type AdminTab =
  | "club_events"
  | "weekly_slots"
  | "match_of_week"
  | "match_results"
  | "board_members"
  | "hall_of_fame"
  | "gallery_albums"
  | "posters"
  | "sponsors"
  | "inbox";

const SPORT_OPTIONS = [
  ...SPORTS_META.map((s) => ({ value: s.key, label: s.name_en })),
  { value: "all", label: "All / Multi-sport" },
];

export default function AdminPage() {
  const { pick } = useLanguage();
  const supabaseReady = isSupabaseConfigured();

  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [role, setRole] = useState<AdminRole | null>(null);
  const [authError, setAuthError] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>("club_events");
  const [store, setStore] = useState<DemoStoreState>(getInitialSeedState);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!supabaseReady) return;
    const supabase = createBrowserSupabase();
    if (!supabase) return;

    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user;
      if (!user?.email) return;
      const { data: allow } = await supabase
        .from("admin_users")
        .select("role")
        .eq("email", user.email)
        .maybeSingle();

      if (!allow) {
        await supabase.auth.signOut();
        setAuthError(
          pick(
            "Cet email n'est pas dans la liste autorisée (admin_users).",
            "This email is not on the allow-list (admin_users)."
          )
        );
        return;
      }
      setSessionEmail(user.email);
      setRole(allow.role as AdminRole);
    });
  }, [supabaseReady, pick]);

  useEffect(() => {
    if (!sessionEmail) return;
    adminFetchAll().then(setStore);
  }, [sessionEmail]);

  const handleSupabaseLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const supabase = createBrowserSupabase();
      if (!supabase) return;
      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailInput.trim(),
        password: passwordInput,
      });
      if (error || !data.user?.email) {
        setAuthError(error?.message || "Login failed");
        return;
      }

      const { data: allow } = await supabase
        .from("admin_users")
        .select("role")
        .eq("email", data.user.email)
        .maybeSingle();

      if (!allow) {
        await supabase.auth.signOut();
        setAuthError(
          pick(
            "Email non autorisé dans public.admin_users.",
            "Email not allow-listed in public.admin_users."
          )
        );
        return;
      }

      setSessionEmail(data.user.email);
      setRole(allow.role as AdminRole);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    const supabase = createBrowserSupabase();
    if (supabase) await supabase.auth.signOut();
    setSessionEmail(null);
    setRole(null);
    setEditing(null);
  };

  // Auth Gate Screen
  if (!sessionEmail || !role) {
    return (
      <section className="mx-auto max-w-md px-4 py-16">
        <div className="border-2 border-[#AF0305] bg-[#151517] p-6 space-y-5">
          <div>
            <span className="font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#AF0305]">
              ESC /ADMIN
            </span>
            <h1 className="mt-1 font-display text-4xl font-black italic uppercase text-[#F3EFE6]">
              {pick("Connexion Bureau", "Board Login")}
            </h1>
          </div>

          {!supabaseReady ? (
            <div className="space-y-4 border border-[#262523] bg-[#0B0B0C] p-4">
              <p className="text-xs leading-relaxed text-[#A8A298]">
                {pick(
                  "Mode démo local actif (clés Supabase absentes dans .env.local). Teste les deux rôles ci-dessous — tes modifications sont sauvegardées localement.",
                  "Local seed demo mode active (Supabase env keys not set). Test either role below — edits save locally."
                )}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setSessionEmail("admin-demo@ensias.local");
                    setRole("admin");
                  }}
                  className="bg-[#AF0305] px-4 py-2.5 font-display text-sm font-black uppercase text-[#F3EFE6]"
                >
                  Demo Admin
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSessionEmail("editor-demo@ensias.local");
                    setRole("editor");
                  }}
                  className="border border-[#F3EFE6]/40 bg-[#151517] px-4 py-2.5 font-display text-sm font-black uppercase text-[#F3EFE6]"
                >
                  Demo Editor
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSupabaseLogin} className="space-y-4">
              {authError && (
                <div className="border border-[#AF0305] bg-[#AF0305]/15 p-3 text-xs text-[#F3EFE6]">
                  {authError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold uppercase text-[#A8A298]">
                  Email (allow-list)
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#A8A298]">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-[#AF0305] py-3 font-display text-base font-black uppercase text-[#F3EFE6]"
              >
                {authLoading ? "..." : pick("Se connecter", "Sign in")}
              </button>
            </form>
          )}
        </div>
      </section>
    );
  }

  const tabs: { id: AdminTab; fr: string; en: string }[] = [
    { id: "club_events", fr: "Événements", en: "Current Events" },
    { id: "weekly_slots", fr: "Cette semaine", en: "This Week" },
    { id: "match_of_week", fr: "Match Semaine", en: "Match of Week" },
    { id: "match_results", fr: "Résultats", en: "Results" },
    { id: "board_members", fr: "Bureau (9)", en: "Board" },
    { id: "hall_of_fame", fr: "Palmarès", en: "Hall of Fame" },
    { id: "gallery_albums", fr: "Galerie", en: "Gallery" },
    { id: "posters", fr: "Affiches", en: "Posters" },
    { id: "sponsors", fr: "Sponsors", en: "Sponsors" },
    { id: "inbox", fr: "Messages", en: "Inbox" },
  ];

  const fieldsForTab = (t: Exclude<AdminTab, "inbox">): AdminFieldDef[] => {
    switch (t) {
      case "club_events":
        return [
          { key: "title_fr", label: "Titre (FR)", type: "text", langGroup: "fr" },
          { key: "description_fr", label: "Description (FR)", type: "textarea", langGroup: "fr" },
          { key: "location_fr", label: "Lieu (FR)", type: "text", langGroup: "fr" },
          { key: "title_en", label: "Title (EN)", type: "text", langGroup: "en" },
          { key: "description_en", label: "Description (EN)", type: "textarea", langGroup: "en" },
          { key: "location_en", label: "Location (EN)", type: "text", langGroup: "en" },
          { key: "sport", label: "Sport", type: "select", options: SPORT_OPTIONS },
          {
            key: "badge_override",
            label: "Badge",
            type: "select",
            options: [
              { value: "live", label: "LIVE" },
              { value: "today", label: "TODAY" },
              { value: "soon", label: "SOON" },
            ],
          },
        ];
      case "weekly_slots":
        return [
          { key: "title_fr", label: "Titre (FR)", type: "text", langGroup: "fr" },
          { key: "location_fr", label: "Lieu (FR)", type: "text", langGroup: "fr" },
          { key: "title_en", label: "Title (EN)", type: "text", langGroup: "en" },
          { key: "location_en", label: "Location (EN)", type: "text", langGroup: "en" },
          {
            key: "day_of_week",
            label: pick("Jour", "Day"),
            type: "select",
            options: [
              { value: "0", label: "Lun / Mon" },
              { value: "1", label: "Mar / Tue" },
              { value: "2", label: "Mer / Wed" },
              { value: "3", label: "Jeu / Thu" },
              { value: "4", label: "Ven / Fri" },
              { value: "5", label: "Sam / Sat" },
              { value: "6", label: "Dim / Sun" },
            ],
          },
          { key: "sport", label: "Sport", type: "select", options: SPORT_OPTIONS.slice(0, 8) },
          { key: "time_start", label: "Start (HH:MM)", type: "text" },
          { key: "time_end", label: "End (HH:MM)", type: "text" },
        ];
      case "match_of_week":
        return [
          { key: "title_fr", label: "Titre (FR)", type: "text", langGroup: "fr" },
          { key: "venue_fr", label: "Lieu (FR)", type: "text", langGroup: "fr" },
          { key: "preview_fr", label: "Avant-match (FR)", type: "textarea", langGroup: "fr" },
          { key: "recap_fr", label: "Résumé (FR)", type: "textarea", langGroup: "fr" },
          { key: "player_of_match_note_fr", label: "Note MVP (FR)", type: "text", langGroup: "fr" },
          { key: "title_en", label: "Title (EN)", type: "text", langGroup: "en" },
          { key: "venue_en", label: "Venue (EN)", type: "text", langGroup: "en" },
          { key: "preview_en", label: "Preview (EN)", type: "textarea", langGroup: "en" },
          { key: "recap_en", label: "Recap (EN)", type: "textarea", langGroup: "en" },
          { key: "player_of_match_note_en", label: "POTM Note (EN)", type: "text", langGroup: "en" },
          { key: "sport", label: "Sport", type: "select", options: SPORT_OPTIONS.slice(0, 8) },
          { key: "home_team", label: "Home Team", type: "text" },
          { key: "away_team", label: "Away Team", type: "text" },
          { key: "kickoff_at", label: "Kickoff", type: "datetime" },
          { key: "is_recap", label: pick("Afficher comme résumé", "Switch to recap mode"), type: "checkbox" },
          { key: "home_score", label: "Home Score", type: "text" },
          { key: "away_score", label: "Away Score", type: "text" },
          { key: "player_of_match_name", label: "Player of the Match", type: "text" },
        ];
      case "match_results":
        return [
          { key: "competition_fr", label: "Compétition (FR)", type: "text", langGroup: "fr" },
          { key: "summary_fr", label: "Résumé (FR)", type: "textarea", langGroup: "fr" },
          { key: "competition_en", label: "Competition (EN)", type: "text", langGroup: "en" },
          { key: "summary_en", label: "Summary (EN)", type: "textarea", langGroup: "en" },
          { key: "sport", label: "Sport", type: "select", options: SPORT_OPTIONS.slice(0, 8) },
          {
            key: "category",
            label: "Category",
            type: "select",
            options: [
              { value: "boys", label: "Boys" },
              { value: "girls", label: "Girls" },
              { value: "mixed", label: "Mixed" },
            ],
          },
          { key: "opponent", label: "Opponent", type: "text" },
          { key: "esc_score", label: "ESC Score", type: "text" },
          { key: "opponent_score", label: "Opponent Score", type: "text" },
          { key: "played_at", label: "Date", type: "date" },
        ];
      case "board_members":
        return [
          { key: "role_fr", label: "Rôle (FR)", type: "text", langGroup: "fr" },
          { key: "fun_line_fr", label: "Citation (FR)", type: "textarea", langGroup: "fr" },
          { key: "role_en", label: "Role (EN)", type: "text", langGroup: "en" },
          { key: "fun_line_en", label: "Fun Line (EN)", type: "textarea", langGroup: "en" },
          { key: "name", label: "Full Name", type: "text" },
          {
            key: "promo",
            label: "Promo",
            type: "select",
            options: [
              { value: "1A", label: "1A" },
              { value: "2A", label: "2A" },
              { value: "3A", label: "3A" },
            ],
          },
          { key: "fav_sport", label: "Fav Sport", type: "select", options: SPORT_OPTIONS.slice(0, 8) },
          { key: "sort_order", label: "Order", type: "number" },
        ];
      case "hall_of_fame":
        return [
          { key: "title_fr", label: "Titre (FR)", type: "text", langGroup: "fr" },
          { key: "detail_fr", label: "Détail (FR)", type: "textarea", langGroup: "fr" },
          { key: "title_en", label: "Title (EN)", type: "text", langGroup: "en" },
          { key: "detail_en", label: "Detail (EN)", type: "textarea", langGroup: "en" },
          { key: "year", label: "Year", type: "text" },
          {
            key: "category",
            label: "Type",
            type: "select",
            options: [
              { value: "trophy", label: "Trophy" },
              { value: "milestone", label: "Milestone" },
            ],
          },
          { key: "sport", label: "Sport", type: "select", options: SPORT_OPTIONS },
        ];
      case "gallery_albums":
        return [
          { key: "title_fr", label: "Titre album (FR)", type: "text", langGroup: "fr" },
          { key: "title_en", label: "Album title (EN)", type: "text", langGroup: "en" },
          { key: "event_date", label: "Event Date", type: "date" },
          { key: "sport", label: "Sport", type: "select", options: SPORT_OPTIONS },
        ];
      case "posters":
        return [
          { key: "title_fr", label: "Titre (FR)", type: "text", langGroup: "fr" },
          { key: "title_en", label: "Title (EN)", type: "text", langGroup: "en" },
          { key: "sport", label: "Sport", type: "select", options: SPORT_OPTIONS },
          { key: "year", label: "Year", type: "text" },
        ];
      case "sponsors":
        return [
          { key: "tagline_fr", label: "Phrase (FR)", type: "text", langGroup: "fr" },
          { key: "tagline_en", label: "Tagline (EN)", type: "text", langGroup: "en" },
          { key: "name", label: "Sponsor Name", type: "text" },
          {
            key: "tier",
            label: "Tier",
            type: "select",
            options: [
              { value: "main", label: "Main" },
              { value: "partner", label: "Partner" },
              { value: "supporter", label: "Supporter" },
            ],
          },
          { key: "website_url", label: "Website URL", type: "text" },
        ];
    }
  };

  const blankItemForTab = (t: Exclude<AdminTab, "inbox">): Record<string, unknown> => {
    const base = { is_published: true, starts_at: null, ends_at: null };
    switch (t) {
      case "club_events":
        return {
          ...base,
          title_fr: "",
          title_en: "",
          description_fr: "",
          description_en: "",
          sport: "volleyball",
          location_fr: "Terrain extérieur ENSIAS",
          location_en: "ENSIAS Outdoor Court",
          badge_override: "soon",
          image_url: null,
        };
      case "weekly_slots":
        return {
          ...base,
          day_of_week: 0,
          time_start: "18:00",
          time_end: "20:00",
          sport: "volleyball",
          title_fr: "",
          title_en: "",
          location_fr: "Terrain extérieur",
          location_en: "Outdoor Court",
          image_url: null,
        };
      case "match_of_week":
        return {
          ...base,
          sport: "basketball",
          title_fr: "",
          title_en: "",
          home_team: "ENSIAS Eagles",
          away_team: "",
          venue_fr: "Terrain extérieur ENSIAS",
          venue_en: "ENSIAS Outdoor Court",
          kickoff_at: new Date(Date.now() + 86400000).toISOString(),
          is_recap: false,
          home_score: "",
          away_score: "",
          preview_fr: "",
          preview_en: "",
          recap_fr: "",
          recap_en: "",
          player_of_match_name: "",
          player_of_match_note_fr: "",
          player_of_match_note_en: "",
          image_url: null,
        };
      case "match_results":
        return {
          ...base,
          sport: "football",
          category: "boys",
          competition_fr: "",
          competition_en: "",
          opponent: "",
          esc_score: "",
          opponent_score: "",
          outcome: "tbd",
          played_at: new Date().toISOString().slice(0, 10),
          summary_fr: "",
          summary_en: "",
          image_url: null,
        };
      case "board_members":
        return {
          ...base,
          name: "",
          role_fr: "",
          role_en: "",
          promo: "2A",
          fav_sport: "volleyball",
          fun_line_fr: "",
          fun_line_en: "",
          stats: { stamina: 85, organization: 85, hype: 85, trashTalk: 85 },
          photo_url: null,
          sort_order: 10,
        };
      case "hall_of_fame":
        return {
          ...base,
          year: "2026",
          title_fr: "",
          title_en: "",
          category: "trophy",
          sport: "all",
          detail_fr: "",
          detail_en: "",
          image_url: null,
        };
      case "gallery_albums":
        return {
          ...base,
          title_fr: "",
          title_en: "",
          event_date: new Date().toISOString().slice(0, 10),
          sport: "all",
          cover_url: null,
          photos: [],
        };
      case "posters":
        return {
          ...base,
          title_fr: "",
          title_en: "",
          sport: "all",
          year: "2026",
          image_url: null,
        };
      case "sponsors":
        return {
          ...base,
          name: "",
          tier: "partner",
          tagline_fr: "",
          tagline_en: "",
          logo_url: null,
          website_url: "",
        };
    }
  };

  const handleSaveRecord = async (updated: Record<string, unknown>) => {
    if (tab === "inbox") return;
    const normalized = { ...updated };
    if ("day_of_week" in normalized) {
      normalized.day_of_week = Number(normalized.day_of_week);
    }
    await adminUpsertRecord(tab, normalized as never);
    const refreshed = await adminFetchAll();
    setStore(refreshed);
    setEditing(null);
    setNotice(pick("Modifications enregistrées.", "Saved successfully."));
  };

  const handleDeleteRecord = async (id: string) => {
    if (tab === "inbox" || role !== "admin") return;
    await adminDeleteRecord(tab, id);
    const refreshed = await adminFetchAll();
    setStore(refreshed);
    setEditing(null);
    setNotice(pick("Élément supprimé.", "Item deleted."));
  };

  const toggleHandled = async (
    table: "join_requests" | "sponsor_inquiries",
    item: { id: string; status: "new" | "handled" }
  ) => {
    const nextStatus = item.status === "new" ? "handled" : "new";
    await adminUpsertRecord(table, { ...item, status: nextStatus } as never);
    const refreshed = await adminFetchAll();
    setStore(refreshed);
  };

  const currentList = tab === "inbox" ? [] : (store[tab] as unknown as Array<Record<string, unknown>>);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#262523] pb-5">
        <div>
          <div className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.2em] uppercase text-[#AF0305]">
            <TriangleBullet className="h-2.5 w-2.5" />
            <span>{role.toUpperCase()} • {sessionEmail}</span>
          </div>
          <h1 className="mt-1 font-display text-4xl font-black italic uppercase text-[#F3EFE6]">
            {pick("Tableau de bord ESC", "ESC Admin Board")}
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="border border-[#262523] bg-[#151517] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#F3EFE6] hover:border-[#AF0305]"
        >
          {pick("Déconnexion", "Log out")}
        </button>
      </div>

      {notice && (
        <div className="border border-[#AF0305] bg-[#AF0305]/15 px-4 py-2.5 text-xs font-semibold text-[#F3EFE6]">
          {notice}
        </div>
      )}

      {/* Mobile-friendly horizontal scrollable tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              setEditing(null);
            }}
            className={`shrink-0 px-4 py-2 font-display text-xs font-extrabold tracking-widest uppercase transition-colors ${
              tab === item.id
                ? "bg-[#AF0305] text-[#F3EFE6]"
                : "border border-[#262523] bg-[#151517] text-[#A8A298] hover:text-[#F3EFE6]"
            }`}
          >
            {pick(item.fr, item.en)}
          </button>
        ))}
      </div>

      {/* INBOX VIEW */}
      {tab === "inbox" ? (
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-black uppercase text-[#F3EFE6]">
              {pick("Demandes d'adhésion", "Join Requests")} ({store.join_requests.length})
            </h2>
            {store.join_requests.map((jr) => (
              <div
                key={jr.id}
                className="border-2 border-[#262523] bg-[#151517] p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="font-display text-xl uppercase text-[#F3EFE6]">
                    {jr.full_name} ({jr.promo_year})
                  </strong>
                  <button
                    type="button"
                    onClick={() => toggleHandled("join_requests", jr)}
                    className={`px-2.5 py-1 font-display text-xs font-black uppercase ${
                      jr.status === "handled"
                        ? "border border-[#262523] bg-[#0B0B0C] text-[#A8A298]"
                        : "bg-[#AF0305] text-[#F3EFE6]"
                    }`}
                  >
                    {jr.status === "handled"
                      ? pick("Traité", "Handled")
                      : pick("Nouveau — Marquer traité", "New — Mark handled")}
                  </button>
                </div>
                <div className="text-xs text-[#AF0305] uppercase font-bold">
                  {jr.sport} • {jr.level} • {jr.whatsapp}
                </div>
                {jr.note && <p className="text-xs text-[#A8A298]">{jr.note}</p>}
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-black uppercase text-[#F3EFE6]">
              {pick("Messages Sponsors", "Sponsor Messages")} ({store.sponsor_inquiries.length})
            </h2>
            {store.sponsor_inquiries.map((si) => (
              <div
                key={si.id}
                className="border-2 border-[#262523] bg-[#151517] p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="font-display text-xl uppercase text-[#F3EFE6]">
                    {si.organization}
                  </strong>
                  <button
                    type="button"
                    onClick={() => toggleHandled("sponsor_inquiries", si)}
                    className={`px-2.5 py-1 font-display text-xs font-black uppercase ${
                      si.status === "handled"
                        ? "border border-[#262523] bg-[#0B0B0C] text-[#A8A298]"
                        : "bg-[#AF0305] text-[#F3EFE6]"
                    }`}
                  >
                    {si.status === "handled"
                      ? pick("Traité", "Handled")
                      : pick("Nouveau — Marquer traité", "New — Mark handled")}
                  </button>
                </div>
                <div className="text-xs text-[#AF0305] font-semibold">
                  {si.contact_name} • {si.email}
                </div>
                <p className="text-xs text-[#A8A298]">{si.message}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#A8A298]">
              {pick(
                "Modifie en FR/EN, passe en Brouillon/Publié ou ajoute un nouvel élément.",
                "Edit FR/EN copy, toggle Draft/Published, or add a new entry."
              )}
            </p>
            <button
              type="button"
              onClick={() => setEditing(blankItemForTab(tab))}
              className="bg-[#AF0305] px-5 py-2.5 font-display text-sm font-black uppercase tracking-wider text-[#F3EFE6] hover:bg-[#D61F22]"
            >
              + {pick("Ajouter", "Add new")}
            </button>
          </div>

          {editing && (
            <AdminEditorPanel
              title={
                editing.id
                  ? pick("Modifier l'élément", "Edit entry")
                  : pick("Nouvel élément", "New entry")
              }
              item={editing}
              fields={fieldsForTab(tab)}
              imageKey={
                tab === "board_members"
                  ? "photo_url"
                  : tab === "gallery_albums"
                  ? "cover_url"
                  : tab === "sponsors"
                  ? "logo_url"
                  : "image_url"
              }
              canDelete={role === "admin"}
              onSave={handleSaveRecord}
              onDelete={handleDeleteRecord}
              onCancel={() => setEditing(null)}
            />
          )}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {currentList.map((row) => {
              const titleText = String(
                row.title_fr || row.name || row.competition_fr || row.id
              );
              return (
                <div
                  key={String(row.id)}
                  className="flex items-center justify-between gap-3 border border-[#262523] bg-[#151517] p-4"
                >
                  <div className="min-w-0">
                    <span
                      className={`inline-block px-1.5 py-0.5 font-display text-[10px] font-bold uppercase ${
                        row.is_published
                          ? "bg-[#AF0305] text-[#F3EFE6]"
                          : "bg-[#262523] text-[#A8A298]"
                      }`}
                    >
                      {row.is_published ? "PUBLISHED" : "DRAFT"}
                    </span>
                    <div className="mt-1 truncate font-display text-lg font-bold uppercase text-[#F3EFE6]">
                      {titleText}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditing(row)}
                    className="shrink-0 border border-[#262523] bg-[#0B0B0C] px-3 py-1.5 text-xs font-bold uppercase text-[#F3EFE6] hover:border-[#AF0305]"
                  >
                    {pick("Éditer", "Edit")}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
