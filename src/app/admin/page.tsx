"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { AdminRole, AuditLogEntry, StaffProfile } from "@/lib/types";
import { DEFAULT_VOLLEY_ABILITIES, SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  adminDeleteRecord,
  adminFetchAll,
  adminUpsertRecord,
  logAdminAction,
} from "@/lib/data/repository";
import {
  getInitialSeedState,
  pruneTwoMonthLogs,
  readDemoStore,
  writeDemoStore,
  type DemoStoreState,
} from "@/lib/data/demo-store";
import { AdminEditorPanel, type AdminFieldDef } from "@/components/admin/AdminEditorPanel";
import {
  ActivityLogPanel,
  MyProfilePanel,
  TeamAccessPanel,
} from "@/components/admin/AdminTeamAuditPanels";
import {
  LiveAndWrappedAdminPanel,
  MuseumAdminPanel,
  VoteAdminPanel,
} from "@/components/admin/AdminExtraPanels";
import { TriangleBullet } from "@/components/ui/Marks";

type AdminTab =
  | "club_events"
  | "weekly_slots"
  | "match_of_week"
  | "match_results"
  | "team_players"
  | "club_kits"
  | "board_members"
  | "hall_of_fame"
  | "gallery_albums"
  | "sponsors"
  | "museum"
  | "votes"
  | "live_wrapped"
  | "inbox"
  | "profile"
  | "team_access"
  | "activity_log";

type ContentTab = Exclude<
  AdminTab,
  "inbox" | "profile" | "team_access" | "activity_log" | "museum" | "votes" | "live_wrapped"
>;

const SPORT_OPTIONS = [
  ...SPORTS_META.map((s) => ({ value: s.key, label: s.name_en })),
  { value: "all", label: "All / Multi-sport" },
];

export default function AdminPage() {
  const { pick } = useLanguage();
  const supabaseReady = isSupabaseConfigured();

  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [role, setRole] = useState<AdminRole | null>(null);
  const [currentProfile, setCurrentProfile] = useState<StaffProfile | null>(null);
  const [staffList, setStaffList] = useState<StaffProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [authError, setAuthError] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>("club_events");
  const [store, setStore] = useState<DemoStoreState>(getInitialSeedState);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [notice, setNotice] = useState("");

  const getSupabaseAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    if (!supabaseReady) return {};
    const supabase = createBrowserSupabase();
    if (!supabase) return {};
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [supabaseReady]);

  const loadAdminMeta = useCallback(
    async (activeEmail: string, activeRole: AdminRole) => {
      if (!supabaseReady) {
        const demo = readDemoStore();
        const cleanedLogs = pruneTwoMonthLogs(demo.audit_logs);
        if (cleanedLogs.length !== demo.audit_logs.length) {
          writeDemoStore({ ...demo, audit_logs: cleanedLogs });
        }
        const me =
          demo.staff_profiles.find(
            (s) => s.email.toLowerCase() === activeEmail.toLowerCase()
          ) ?? null;
        if (me) {
          setCurrentProfile({
            email: me.email,
            role: me.role,
            display_name: me.display_name,
            title: me.title,
            avatar_url: me.avatar_url,
            last_seen_at: me.last_seen_at,
            created_by: me.created_by,
            created_at: me.created_at,
          });
        }
        setStaffList(
          demo.staff_profiles.map((s) => ({
            email: s.email,
            role: s.role,
            display_name: s.display_name,
            title: s.title,
            avatar_url: s.avatar_url,
            last_seen_at: s.last_seen_at,
            created_by: s.created_by,
            created_at: s.created_at,
          }))
        );
        setAuditLogs(cleanedLogs);
        return;
      }

      const headers = await getSupabaseAuthHeaders();
      const staffRes = await fetch("/api/admin/staff", { headers });
      if (staffRes.ok) {
        const json = await staffRes.json();
        if (json.current) setCurrentProfile(json.current);
        if (Array.isArray(json.staff)) setStaffList(json.staff);
      }

      if (activeRole === "super_admin") {
        const auditRes = await fetch("/api/admin/audit", { headers });
        if (auditRes.ok) {
          const json = await auditRes.json();
          if (Array.isArray(json.logs)) setAuditLogs(json.logs);
        }
      }
    },
    [getSupabaseAuthHeaders, supabaseReady]
  );

  useEffect(() => {
    if (!supabaseReady) return;
    const supabase = createBrowserSupabase();
    if (!supabase) return;

    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user;
      if (!user?.email) return;
      const res = await fetch("/api/admin/staff", {
        headers: data.session?.access_token
          ? { Authorization: `Bearer ${data.session.access_token}` }
          : {},
      });
      if (!res.ok) {
        await supabase.auth.signOut();
        setAuthError(
          pick(
            "Cet email n'est pas autorisé à accéder au tableau de bord.",
            "This email is not authorized to access the admin dashboard."
          )
        );
        return;
      }
      const json = await res.json();
      const profile: StaffProfile | null = json.current ?? null;
      if (!profile) return;
      setSessionEmail(profile.email);
      setRole(profile.role);
      setCurrentProfile(profile);
      if (Array.isArray(json.staff)) setStaffList(json.staff);
    });
  }, [supabaseReady, pick]);

  useEffect(() => {
    if (!sessionEmail || !role) return;
    adminFetchAll().then(setStore);
    loadAdminMeta(sessionEmail, role);
  }, [sessionEmail, role, loadAdminMeta]);

  // 60-second presence heartbeat so Super Admins see who is actively using /admin
  useEffect(() => {
    if (!sessionEmail || !role) return;
    const pingPresence = async () => {
      if (!supabaseReady) {
        const demo = readDemoStore();
        const now = new Date().toISOString();
        const nextStaff = demo.staff_profiles.map((s) =>
          s.email.toLowerCase() === sessionEmail.toLowerCase()
            ? { ...s, last_seen_at: now }
            : s
        );
        writeDemoStore({ ...demo, staff_profiles: nextStaff });
        return;
      }
      const headers = await getSupabaseAuthHeaders();
      await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({ heartbeatOnly: true }),
      });
    };
    pingPresence();
    const timer = window.setInterval(pingPresence, 60000);
    return () => window.clearInterval(timer);
  }, [sessionEmail, role, supabaseReady, getSupabaseAuthHeaders]);

  const completeDemoSignIn = (email: string) => {
    const demo = readDemoStore();
    const now = new Date().toISOString();
    const target = demo.staff_profiles.find(
      (s) => s.email.toLowerCase() === email.toLowerCase()
    );
    if (!target) return;
    const nextStaff = demo.staff_profiles.map((s) =>
      s.email.toLowerCase() === target.email.toLowerCase()
        ? { ...s, last_seen_at: now }
        : s
    );
    writeDemoStore({ ...demo, staff_profiles: nextStaff });
    setSessionEmail(target.email);
    setRole(target.role);
    setCurrentProfile({
      email: target.email,
      role: target.role,
      display_name: target.display_name,
      title: target.title,
      avatar_url: target.avatar_url,
      last_seen_at: now,
      created_by: target.created_by,
      created_at: target.created_at,
    });
    logAdminAction({
      actor_email: target.email,
      actor_name: target.display_name,
      actor_role: target.role,
      action: "login",
      target_table: "auth",
      target_id: target.email,
      target_label: target.display_name,
      summary: `${target.display_name} signed into /admin`,
    });
  };

  const handleDemoLoginForm = (e: FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const demo = readDemoStore();
    const normalizedEmail = emailInput.trim().toLowerCase();
    const found = demo.staff_profiles.find(
      (s) =>
        s.email.toLowerCase() === normalizedEmail &&
        s.password === passwordInput
    );
    if (!found) {
      setAuthError(
        pick(
          "Email ou mot de passe incorrect en mode démo.",
          "Invalid email or password in demo mode."
        )
      );
      return;
    }
    completeDemoSignIn(found.email);
  };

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

      const token = data.session?.access_token;
      const res = await fetch("/api/admin/staff", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        await supabase.auth.signOut();
        setAuthError(
          errJson?.error && errJson.error !== "Unauthorized"
            ? String(errJson.error)
            : pick(
                "Email non autorisé dans public.admin_users.",
                "Email not allow-listed in public.admin_users."
              )
        );
        return;
      }
      const json = await res.json();
      const profile: StaffProfile | null = json.current ?? null;
      if (!profile) {
        await supabase.auth.signOut();
        return;
      }

      setSessionEmail(profile.email);
      setRole(profile.role);
      setCurrentProfile(profile);
      await logAdminAction(
        {
          actor_email: profile.email,
          actor_name: profile.display_name,
          actor_role: profile.role,
          action: "login",
          target_table: "auth",
          target_id: profile.email,
          target_label: profile.display_name,
          summary: `${profile.display_name} signed into /admin`,
        },
        token
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    const supabase = createBrowserSupabase();
    if (supabase) await supabase.auth.signOut();
    setSessionEmail(null);
    setRole(null);
    setCurrentProfile(null);
    setStaffList([]);
    setAuditLogs([]);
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
                  "Mode démo local actif (clés Supabase absentes dans .env.local). Connecte-toi avec un compte créé par un Super Admin ou utilise les raccourcis ci-dessous.",
                  "Local demo mode active (Supabase keys missing). Sign in with an account added by a Super Admin or use the quick shortcuts below."
                )}
              </p>

              <form onSubmit={handleDemoLoginForm} className="space-y-3">
                {authError && (
                  <div className="border border-[#AF0305] bg-[#AF0305]/15 p-2.5 text-xs text-[#F3EFE6]">
                    {authError}
                  </div>
                )}
                <input
                  type="email"
                  required
                  placeholder="email@ensias.ma"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full border border-[#262523] bg-[#151517] px-3 py-2 text-xs text-[#F3EFE6]"
                />
                <input
                  type="password"
                  required
                  placeholder={pick("Mot de passe (démo: esc2026)", "Password (demo: esc2026)")}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full border border-[#262523] bg-[#151517] px-3 py-2 text-xs text-[#F3EFE6]"
                />
                <button
                  type="submit"
                  className="w-full bg-[#AF0305] py-2.5 font-display text-sm font-black uppercase text-[#F3EFE6]"
                >
                  {pick("Connexion Email + Mot de passe", "Sign in Email + Password")}
                </button>
              </form>

              <div className="border-t border-[#262523] pt-3 space-y-2">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#A8A298]">
                  {pick("Accès rapide démo", "Quick demo shortcuts")}
                </span>
                <div className="grid gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => completeDemoSignIn("founder1@ensias.ma")}
                    className="bg-[#AF0305] px-2 py-2 font-display text-xs font-black uppercase text-[#F3EFE6]"
                  >
                    Super Admin 1
                  </button>
                  <button
                    type="button"
                    onClick={() => completeDemoSignIn("founder2@ensias.ma")}
                    className="bg-[#AF0305]/80 px-2 py-2 font-display text-xs font-black uppercase text-[#F3EFE6]"
                  >
                    Super Admin 2
                  </button>
                  <button
                    type="button"
                    onClick={() => completeDemoSignIn("editor@ensias.ma")}
                    className="border border-[#F3EFE6]/40 bg-[#151517] px-2 py-2 font-display text-xs font-black uppercase text-[#F3EFE6]"
                  >
                    Demo Editor
                  </button>
                </div>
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
    { id: "club_events", fr: "Événements & Articles", en: "Events & Articles" },
    { id: "weekly_slots", fr: "Cette semaine", en: "This Week" },
    { id: "match_of_week", fr: "Match Semaine", en: "Match of Week" },
    { id: "match_results", fr: "Résultats", en: "Results" },
    { id: "team_players", fr: "Joueurs Équipes", en: "Team Players" },
    { id: "club_kits", fr: "Tenues du Club", en: "Club Kits" },
    { id: "board_members", fr: "Bureau (9)", en: "Board" },
    { id: "hall_of_fame", fr: "Palmarès", en: "Hall of Fame" },
    { id: "museum", fr: "Musée", en: "Museum" },
    { id: "votes", fr: "Vote du mois", en: "Monthly Vote" },
    { id: "live_wrapped", fr: "Live & Wrapped", en: "Live & Wrapped" },
    { id: "gallery_albums", fr: "Galerie", en: "Gallery" },
    { id: "sponsors", fr: "Sponsors", en: "Sponsors" },
    { id: "inbox", fr: "Messages", en: "Inbox" },
    { id: "profile", fr: "Mon Profil", en: "My Profile" },
    ...(role === "super_admin"
      ? ([
          { id: "team_access", fr: "Équipe & Accès", en: "Team & Access" },
          { id: "activity_log", fr: "Journal (2 mois)", en: "Activity (2m)" },
        ] as { id: AdminTab; fr: string; en: string }[])
      : []),
  ];

  const fieldsForTab = (t: ContentTab): AdminFieldDef[] => {
    switch (t) {
      case "club_events":
        return [
          { key: "title_fr", label: "Titre (FR)", type: "text", langGroup: "fr" },
          { key: "description_fr", label: "Résumé court (FR)", type: "textarea", langGroup: "fr" },
          { key: "article_fr", label: "Article complet (FR)", type: "textarea", langGroup: "fr" },
          { key: "location_fr", label: "Lieu (FR)", type: "text", langGroup: "fr" },
          { key: "title_en", label: "Title (EN)", type: "text", langGroup: "en" },
          { key: "description_en", label: "Short summary (EN)", type: "textarea", langGroup: "en" },
          { key: "article_en", label: "Full article (EN)", type: "textarea", langGroup: "en" },
          { key: "location_en", label: "Location (EN)", type: "text", langGroup: "en" },
          { key: "author_name", label: pick("Auteur / Éditeur", "Author / Editor"), type: "text" },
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
          { key: "email", label: "Email (Bureau)", type: "text" },
          { key: "linkedin_url", label: "LinkedIn URL", type: "text" },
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
      case "team_players":
        return [
          { key: "position_fr", label: "Poste / Rôle (FR)", type: "text", langGroup: "fr" },
          { key: "bio_fr", label: "Bio courte (FR)", type: "textarea", langGroup: "fr" },
          { key: "signature_move_fr", label: "Arme / Spécialité (FR)", type: "text", langGroup: "fr" },
          { key: "concern_fr", label: "Préoccupation / Note perso (FR)", type: "text", langGroup: "fr" },
          { key: "position_en", label: "Position (EN)", type: "text", langGroup: "en" },
          { key: "bio_en", label: "Short bio (EN)", type: "textarea", langGroup: "en" },
          { key: "signature_move_en", label: "Signature move (EN)", type: "text", langGroup: "en" },
          { key: "concern_en", label: "Current Concern / Note (EN)", type: "text", langGroup: "en" },
          { key: "name", label: pick("Nom du joueur", "Player Name"), type: "text" },
          { key: "sport", label: "Sport", type: "select", options: SPORT_OPTIONS.slice(0, 8) },
          {
            key: "gender",
            label: pick("Équipe", "Squad"),
            type: "select",
            options: [
              { value: "boys", label: "Garçons / Boys" },
              { value: "girls", label: "Filles / Girls" },
            ],
          },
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
          { key: "jersey_number", label: pick("Numéro maillot", "Jersey #"), type: "text" },
          { key: "accent_color", label: pick("Couleur carte", "Card Accent Color"), type: "color" },
          { key: "sort_order", label: "Order", type: "number" },
        ];
      case "club_kits":
        return [
          { key: "title_fr", label: "Nom tenue (FR)", type: "text", langGroup: "fr" },
          { key: "description_fr", label: "Description (FR)", type: "textarea", langGroup: "fr" },
          { key: "title_en", label: "Kit title (EN)", type: "text", langGroup: "en" },
          { key: "description_en", label: "Description (EN)", type: "textarea", langGroup: "en" },
          { key: "season_year", label: pick("Année / Saison", "Season Year"), type: "text" },
          {
            key: "kit_type",
            label: pick("Type", "Kit Type"),
            type: "select",
            options: [
              { value: "home", label: "Domicile / Home" },
              { value: "away", label: "Extérieur / Away" },
              { value: "training", label: "Entraînement / Training" },
              { value: "special", label: "Édition Spéciale / Special" },
            ],
          },
          { key: "sport", label: "Sport", type: "select", options: SPORT_OPTIONS },
          { key: "primary_color", label: pick("Couleur principale", "Primary Color"), type: "color" },
          { key: "secondary_color", label: pick("Couleur secondaire", "Secondary Color"), type: "color" },
        ];
      case "gallery_albums":
        return [
          { key: "title_fr", label: "Titre album (FR)", type: "text", langGroup: "fr" },
          { key: "title_en", label: "Album title (EN)", type: "text", langGroup: "en" },
          { key: "event_date", label: "Event Date", type: "date" },
          { key: "sport", label: "Sport", type: "select", options: SPORT_OPTIONS },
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

  const blankItemForTab = (t: ContentTab): Record<string, unknown> => {
    const base = { is_published: true, starts_at: null, ends_at: null };
    switch (t) {
      case "club_events":
        return {
          ...base,
          title_fr: "",
          title_en: "",
          description_fr: "",
          description_en: "",
          article_fr: "",
          article_en: "",
          article_photos: [],
          author_name: sessionEmail || "",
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
          email: "",
          linkedin_url: "",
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
      case "team_players":
        return {
          ...base,
          name: "",
          sport: "volleyball",
          gender: "boys",
          promo: "2A",
          jersey_number: "07",
          position_fr: "",
          position_en: "",
          bio_fr: "",
          bio_en: "",
          concern_fr: "",
          concern_en: "",
          signature_move_fr: "",
          signature_move_en: "",
          accent_color: "#AF0305",
          photo_url: null,
          ability_stats: DEFAULT_VOLLEY_ABILITIES.map((s) => ({ ...s })),
          sort_order: 10,
        };
      case "club_kits":
        return {
          ...base,
          season_year: "2026",
          title_fr: "",
          title_en: "",
          kit_type: "home",
          sport: "all",
          description_fr: "",
          description_en: "",
          primary_color: "#0B0B0C",
          secondary_color: "#AF0305",
          image_url: null,
          back_image_url: null,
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

  const isContentTab = (t: AdminTab): t is ContentTab =>
    t !== "inbox" &&
    t !== "profile" &&
    t !== "team_access" &&
    t !== "activity_log" &&
    t !== "museum" &&
    t !== "votes" &&
    t !== "live_wrapped";

  const describeItem = (row: Record<string, unknown>) =>
    String(row.title_fr || row.name || row.competition_fr || row.id || "item");

  const handleSaveRecord = async (updated: Record<string, unknown>) => {
    if (!isContentTab(tab)) return;
    const isNew = !updated.id;
    const normalized = { ...updated };
    if ("day_of_week" in normalized) {
      normalized.day_of_week = Number(normalized.day_of_week);
    }
    const saved = await adminUpsertRecord(tab, normalized as never);
    const refreshed = await adminFetchAll();
    setStore(refreshed);
    setEditing(null);
    setNotice(pick("Modifications enregistrées.", "Saved successfully."));

    const headers = await getSupabaseAuthHeaders();
    const token = headers.Authorization?.replace("Bearer ", "");
    await logAdminAction(
      {
        actor_email: sessionEmail,
        actor_name: currentProfile?.display_name || sessionEmail,
        actor_role: role,
        action: isNew ? "create" : "update",
        target_table: tab,
        target_id: String((saved as { id?: string })?.id || updated.id || ""),
        target_label: describeItem(normalized),
        summary: `${isNew ? "Created" : "Updated"} ${describeItem(normalized)} in ${tab}`,
      },
      token
    );
    await loadAdminMeta(sessionEmail, role);
  };

  const handleDeleteRecord = async (id: string) => {
    if (!isContentTab(tab) || (role !== "admin" && role !== "super_admin")) return;
    const existing = (store[tab] as unknown as Array<Record<string, unknown>>).find(
      (r) => String(r.id) === id
    );
    await adminDeleteRecord(tab, id);
    const refreshed = await adminFetchAll();
    setStore(refreshed);
    setEditing(null);
    setNotice(pick("Élément supprimé.", "Item deleted."));

    const headers = await getSupabaseAuthHeaders();
    const token = headers.Authorization?.replace("Bearer ", "");
    const deletedLabel = existing ? describeItem(existing) : id;
    await logAdminAction(
      {
        actor_email: sessionEmail,
        actor_name: currentProfile?.display_name || sessionEmail,
        actor_role: role,
        action: "delete",
        target_table: tab,
        target_id: id,
        target_label: deletedLabel,
        summary: `Deleted ${deletedLabel} from ${tab}`,
      },
      token
    );
    await loadAdminMeta(sessionEmail, role);
  };

  const toggleHandled = async (
    table: "join_requests" | "sponsor_inquiries",
    item: { id: string; status: "new" | "handled" }
  ) => {
    const nextStatus = item.status === "new" ? "handled" : "new";
    await adminUpsertRecord(table, { ...item, status: nextStatus } as never);
    const refreshed = await adminFetchAll();
    setStore(refreshed);

    const headers = await getSupabaseAuthHeaders();
    const token = headers.Authorization?.replace("Bearer ", "");
    await logAdminAction(
      {
        actor_email: sessionEmail,
        actor_name: currentProfile?.display_name || sessionEmail,
        actor_role: role,
        action: "update",
        target_table: table,
        target_id: item.id,
        target_label: `${table} #${item.id}`,
        summary: `Marked ${table} #${item.id} as ${nextStatus}`,
      },
      token
    );
    await loadAdminMeta(sessionEmail, role);
  };

  const handleSaveProfile = async (patch: {
    display_name: string;
    title: string;
    avatar_url: string | null;
  }) => {
    if (!supabaseReady) {
      const demo = readDemoStore();
      const now = new Date().toISOString();
      const nextStaff = demo.staff_profiles.map((s) =>
        s.email.toLowerCase() === sessionEmail.toLowerCase()
          ? {
              ...s,
              display_name: patch.display_name || s.display_name,
              title: patch.title || s.title,
              avatar_url: patch.avatar_url,
              last_seen_at: now,
            }
          : s
      );
      writeDemoStore({ ...demo, staff_profiles: nextStaff });
      await logAdminAction({
        actor_email: sessionEmail,
        actor_name: patch.display_name || sessionEmail,
        actor_role: role,
        action: "profile_update",
        target_table: "admin_users",
        target_id: sessionEmail,
        target_label: patch.display_name || sessionEmail,
        summary: `Updated profile (${patch.display_name} — ${patch.title})`,
      });
      await loadAdminMeta(sessionEmail, role);
      setNotice(pick("Profil mis à jour.", "Profile updated."));
      return;
    }

    const headers = await getSupabaseAuthHeaders();
    const res = await fetch("/api/admin/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      throw new Error(j.error || "Profile update failed");
    }
    await loadAdminMeta(sessionEmail, role);
    setNotice(pick("Profil mis à jour.", "Profile updated."));
  };

  const handleCreateStaffUser = async (payload: {
    email: string;
    password: string;
    display_name: string;
    title: string;
    role: AdminRole;
  }) => {
    if (!supabaseReady) {
      const demo = readDemoStore();
      const cleanEmail = payload.email.trim().toLowerCase();
      if (demo.staff_profiles.some((s) => s.email.toLowerCase() === cleanEmail)) {
        throw new Error(pick("Cet email existe déjà.", "Email already exists."));
      }
      const now = new Date().toISOString();
      const nextStaff = [
        ...demo.staff_profiles,
        {
          email: cleanEmail,
          role: payload.role,
          display_name: payload.display_name,
          title: payload.title,
          avatar_url: null,
          last_seen_at: null,
          created_by: sessionEmail,
          created_at: now,
          password: payload.password,
        },
      ];
      writeDemoStore({ ...demo, staff_profiles: nextStaff });
      await logAdminAction({
        actor_email: sessionEmail,
        actor_name: currentProfile?.display_name || sessionEmail,
        actor_role: role,
        action: "user_created",
        target_table: "admin_users",
        target_id: cleanEmail,
        target_label: payload.display_name,
        summary: `Added ${payload.display_name} (${cleanEmail}) as ${payload.role}`,
      });
      await loadAdminMeta(sessionEmail, role);
      setNotice(pick("Compte créé.", "Account created."));
      return;
    }

    const headers = await getSupabaseAuthHeaders();
    const res = await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Could not create user");
    await loadAdminMeta(sessionEmail, role);
    setNotice(pick("Compte créé dans Supabase Auth + Bureau.", "Account created in Supabase Auth + Staff."));
  };

  const handleChangeStaffRole = async (targetEmail: string, nextRole: AdminRole) => {
    if (!supabaseReady) {
      const demo = readDemoStore();
      const nextStaff = demo.staff_profiles.map((s) =>
        s.email.toLowerCase() === targetEmail.toLowerCase() ? { ...s, role: nextRole } : s
      );
      writeDemoStore({ ...demo, staff_profiles: nextStaff });
      await logAdminAction({
        actor_email: sessionEmail,
        actor_name: currentProfile?.display_name || sessionEmail,
        actor_role: role,
        action: "update",
        target_table: "admin_users",
        target_id: targetEmail,
        target_label: targetEmail,
        summary: `Changed ${targetEmail} role to ${nextRole}`,
      });
      await loadAdminMeta(sessionEmail, role);
      return;
    }

    const headers = await getSupabaseAuthHeaders();
    const res = await fetch("/api/admin/staff", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify({ email: targetEmail, role: nextRole }),
    });
    if (res.ok) await loadAdminMeta(sessionEmail, role);
  };

  const handleRemoveStaffUser = async (targetEmail: string) => {
    if (!supabaseReady) {
      const demo = readDemoStore();
      const nextStaff = demo.staff_profiles.filter(
        (s) => s.email.toLowerCase() !== targetEmail.toLowerCase()
      );
      writeDemoStore({ ...demo, staff_profiles: nextStaff });
      await logAdminAction({
        actor_email: sessionEmail,
        actor_name: currentProfile?.display_name || sessionEmail,
        actor_role: role,
        action: "user_removed",
        target_table: "admin_users",
        target_id: targetEmail,
        target_label: targetEmail,
        summary: `Removed staff access for ${targetEmail}`,
      });
      await loadAdminMeta(sessionEmail, role);
      return;
    }

    const headers = await getSupabaseAuthHeaders();
    const res = await fetch(`/api/admin/staff?email=${encodeURIComponent(targetEmail)}`, {
      method: "DELETE",
      headers,
    });
    if (res.ok) await loadAdminMeta(sessionEmail, role);
  };

  const currentList = isContentTab(tab)
    ? (store[tab] as unknown as Array<Record<string, unknown>>)
    : [];

  return (
    <div className="mx-auto max-w-7xl rounded-[12px] border border-black/30 bg-[#0C1013] px-4 py-8 shadow-[0_24px_60px_rgba(0,0,0,0.4)] sm:px-6 sm:py-12 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#262523] pb-5">
        <div className="flex items-center gap-4">
          {currentProfile?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentProfile.avatar_url}
              alt={currentProfile.display_name}
              className="h-12 w-12 shrink-0 border-2 border-[#AF0305] object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-[#AF0305] bg-[#151517] font-display text-lg font-black uppercase text-[#F3EFE6]">
              {(currentProfile?.display_name || sessionEmail).slice(0, 2).toUpperCase()}
            </div>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2 font-display text-xs font-extrabold tracking-[0.2em] uppercase text-[#AF0305]">
              <TriangleBullet className="h-2.5 w-2.5" />
              <span>
                {role.replace("_", " ").toUpperCase()} • {currentProfile?.display_name || sessionEmail}
              </span>
              {currentProfile?.title && (
                <span className="text-[#A8A298]">({currentProfile.title})</span>
              )}
            </div>
            <h1 className="mt-1 font-display text-4xl font-black italic uppercase text-[#F3EFE6]">
              {pick("Tableau de bord ESC", "ESC Admin Board")}
            </h1>
          </div>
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

      {/* PROFILE / TEAM / AUDIT / INBOX / CONTENT VIEWS */}
      {tab === "profile" ? (
        <MyProfilePanel
          profile={
            currentProfile ?? {
              email: sessionEmail,
              role,
              display_name: sessionEmail.split("@")[0] || "Staff",
              title: "Membre ESC",
              avatar_url: null,
              last_seen_at: new Date().toISOString(),
              created_by: null,
              created_at: new Date().toISOString(),
            }
          }
          onSaveProfile={handleSaveProfile}
        />
      ) : tab === "team_access" && role === "super_admin" ? (
        <TeamAccessPanel
          currentEmail={sessionEmail}
          staffList={staffList}
          onCreateUser={handleCreateStaffUser}
          onChangeRole={handleChangeStaffRole}
          onRemoveUser={handleRemoveStaffUser}
          onRefresh={() => loadAdminMeta(sessionEmail, role)}
        />
      ) : tab === "activity_log" && role === "super_admin" ? (
        <ActivityLogPanel
          logs={auditLogs}
          onRefresh={() => loadAdminMeta(sessionEmail, role)}
        />
      ) : tab === "museum" ? (
        <MuseumAdminPanel />
      ) : tab === "votes" ? (
        <VoteAdminPanel />
      ) : tab === "live_wrapped" ? (
        <LiveAndWrappedAdminPanel />
      ) : tab === "inbox" ? (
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
      ) : !isContentTab(tab) ? null : (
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
                tab === "board_members" || tab === "team_players"
                  ? "photo_url"
                  : tab === "gallery_albums"
                  ? "cover_url"
                  : tab === "sponsors"
                  ? "logo_url"
                  : "image_url"
              }
              galleryKey={tab === "club_events" ? "article_photos" : undefined}
              secondaryImageKey={tab === "club_kits" ? "back_image_url" : undefined}
              abilityKey={tab === "team_players" ? "ability_stats" : undefined}
              canDelete={role === "admin" || role === "super_admin"}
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
