"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { AdminRole, AuditLogEntry, StaffProfile } from "@/lib/types";
import { uploadClubImage } from "@/lib/supabase/image-compress";
import { useLanguage } from "@/lib/i18n/context";
import { EagleMark, TriangleBullet } from "@/components/ui/Marks";

function formatRelativeSeen(iso: string | null, pick: (fr: string, en: string) => string) {
  if (!iso) return { label: pick("Jamais connecté", "Never signed in"), online: false };
  const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diffMin <= 5) return { label: pick("En ligne maintenant", "Online now"), online: true };
  if (diffMin < 60) return { label: pick(`Vu il y a ${diffMin} min`, `Seen ${diffMin}m ago`), online: false };
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return { label: pick(`Vu il y a ${diffH} h`, `Seen ${diffH}h ago`), online: false };
  const diffD = Math.floor(diffH / 24);
  return { label: pick(`Vu il y a ${diffD} j`, `Seen ${diffD}d ago`), online: false };
}

export function MyProfilePanel({
  profile,
  onSaveProfile,
}: {
  profile: StaffProfile;
  onSaveProfile: (patch: {
    display_name: string;
    title: string;
    avatar_url: string | null;
  }) => Promise<void>;
}) {
  const { pick } = useLanguage();
  const [displayName, setDisplayName] = useState(profile.display_name || "");
  const [title, setTitle] = useState(profile.title || "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatar_url || null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const handleAvatar = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadClubImage(file, "avatars");
      setAvatarUrl(url);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      await onSaveProfile({
        display_name: displayName.trim(),
        title: title.trim(),
        avatar_url: avatarUrl,
      });
      setSavedMsg(pick("Profil mis à jour.", "Profile updated."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-2xl border-2 border-[#262523] bg-[#151517] p-6 space-y-6"
    >
      <div className="flex items-center gap-4 border-b border-[#262523] pb-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#AF0305] bg-[#0B0B0C]">
          {avatarUrl ? (
            <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
          ) : (
            <EagleMark className="h-8 w-8" />
          )}
        </div>
        <div>
          <span className="inline-block rounded-full bg-[#AF0305] px-2.5 py-0.5 font-display text-[11px] font-black uppercase tracking-widest text-white">
            {profile.role.replace("_", " ")}
          </span>
          <h2 className="mt-1 font-display text-2xl font-black uppercase text-[#F3EFE6]">
            {displayName || profile.email}
          </h2>
          <p className="text-xs text-[#A8A298]">{profile.email}</p>
        </div>
      </div>

      {savedMsg && (
        <div className="border border-[#AF0305] bg-[#AF0305]/15 px-3 py-2 text-xs font-semibold text-[#F3EFE6]">
          {savedMsg}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
            {pick("Nom affiché", "Display Name")}
          </label>
          <input
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1.5 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
            {pick("Poste / Rôle dans le club", "Club Title / Role")}
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Respo Média / Super Admin"
            className="mt-1.5 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
          {pick("Photo de profil (compression WebP auto)", "Profile Avatar (auto WebP compression)")}
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={handleAvatar}
          disabled={uploading}
          className="mt-2 block w-full text-xs text-[#A8A298] file:mr-3 file:border-0 file:bg-[#AF0305] file:px-3 py-1.5 file:font-display file:text-xs file:font-bold file:uppercase file:text-[#F3EFE6]"
        />
      </div>

      <button
        type="submit"
        disabled={saving || uploading}
        className="bg-[#AF0305] px-6 py-2.5 font-display text-sm font-black uppercase tracking-wider text-[#F3EFE6] hover:bg-[#D61F22] disabled:opacity-60"
      >
        {saving ? pick("Enregistrement...", "Saving...") : pick("Mettre à jour mon profil", "Save my profile")}
      </button>
    </form>
  );
}

export function TeamAccessPanel({
  currentEmail,
  staffList,
  onCreateUser,
  onChangeRole,
  onRemoveUser,
  onRefresh,
}: {
  currentEmail: string;
  staffList: StaffProfile[];
  onCreateUser: (payload: {
    email: string;
    password: string;
    display_name: string;
    title: string;
    role: AdminRole;
  }) => Promise<void>;
  onChangeRole: (email: string, role: AdminRole) => Promise<void>;
  onRemoveUser: (email: string) => Promise<void>;
  onRefresh: () => void;
}) {
  const { pick } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [title, setTitle] = useState("Editor");
  const [role, setRole] = useState<AdminRole>("editor");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError(pick("Mot de passe : 6 caractères minimum.", "Password must be at least 6 characters."));
      return;
    }
    setCreating(true);
    try {
      await onCreateUser({
        email: email.trim().toLowerCase(),
        password,
        display_name: displayName.trim() || email.split("@")[0],
        title: title.trim() || (role === "editor" ? "Editor" : "Admin"),
        role,
      });
      setEmail("");
      setPassword("");
      setDisplayName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create account");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Create Account Form */}
      <form
        onSubmit={handleSubmit}
        className="border-2 border-[#AF0305] bg-[#151517] p-6 space-y-4 lg:col-span-5"
      >
        <div>
          <span className="font-display text-xs font-extrabold tracking-[0.2em] uppercase text-[#AF0305]">
            SUPER ADMIN ONLY
          </span>
          <h2 className="mt-1 font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
            {pick("Ajouter un compte", "Add Staff Account")}
          </h2>
          <p className="mt-1 text-xs text-[#A8A298]">
            {pick(
              "Crée un accès email + mot de passe pour que la personne se connecte via /admin.",
              "Create an email + password login so they can sign in via /admin."
            )}
          </p>
        </div>

        {error && (
          <div className="border border-[#AF0305] bg-[#AF0305]/15 p-3 text-xs text-[#F3EFE6]">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase text-[#A8A298]">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="membre@ensias.ma"
            className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#A8A298]">
            {pick("Mot de passe initial", "Initial Password")}
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min. 6 caractères"
            className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#A8A298]">
              {pick("Nom complet", "Name")}
            </label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ex: Salma"
              className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#A8A298]">
              {pick("Rôle d'accès", "Access Role")}
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as AdminRole)}
              className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
            >
              <option value="editor">{pick("Editor (contenu & articles)", "Editor (content & articles)")}</option>
              <option value="admin">{pick("Admin (contenu + suppressions)", "Admin (content + delete)")}</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#A8A298]">
            {pick("Poste dans le bureau", "Title")}
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Respo Média"
            className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
          />
        </div>

        <button
          type="submit"
          disabled={creating}
          className="w-full bg-[#AF0305] py-3 font-display text-sm font-black uppercase tracking-wider text-white hover:bg-[#D61F22] disabled:opacity-60"
        >
          {creating
            ? pick("Création...", "Creating...")
            : pick("Créer le compte /admin", "Create /admin account")}
        </button>
      </form>

      {/* Active Staff Directory & Live Status */}
      <div className="space-y-4 lg:col-span-7">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-black uppercase text-[#F3EFE6]">
              {pick("Équipe connectée & Profils", "Staff Profiles & Live Presence")} ({staffList.length})
            </h2>
            <p className="text-xs text-[#A8A298]">
              {pick(
                "Vois en temps réel qui utilise le tableau de bord.",
                "Monitor who is currently active in the dashboard."
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="border border-[#262523] bg-[#151517] px-3 py-1.5 text-xs font-bold uppercase text-[#F3EFE6] hover:border-[#AF0305]"
          >
            {pick("Actualiser", "Refresh")}
          </button>
        </div>

        <div className="space-y-3">
          {staffList.map((member) => {
            const seen = formatRelativeSeen(member.last_seen_at, pick);
            const isSelf = member.email.toLowerCase() === currentEmail.toLowerCase();

            return (
              <div
                key={member.email}
                className="flex flex-wrap items-center justify-between gap-4 border border-[#262523] bg-[#151517] p-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#262523] bg-[#0B0B0C]">
                    {member.avatar_url ? (
                      <img
                        src={member.avatar_url}
                        alt={member.display_name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <EagleMark className="h-6 w-6 opacity-80" />
                    )}
                    <span
                      title={seen.label}
                      className={`absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-[#151517] ${
                        seen.online ? "bg-emerald-500" : "bg-[#524d45]"
                      }`}
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-display text-xl font-black uppercase text-[#F3EFE6]">
                        {member.display_name || member.email}
                      </span>
                      {isSelf && (
                        <span className="rounded bg-[#AF0305] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                          {pick("Toi", "You")}
                        </span>
                      )}
                    </div>
                    <div className="truncate text-xs text-[#A8A298]">
                      {member.email} • {member.title || member.role}
                    </div>
                    <div
                      className={`mt-0.5 text-[11px] font-semibold ${
                        seen.online ? "text-emerald-400" : "text-[#A8A298]"
                      }`}
                    >
                      ● {seen.label}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={member.role}
                    disabled={isSelf}
                    onChange={(e) => onChangeRole(member.email, e.target.value as AdminRole)}
                    className="border border-[#262523] bg-[#0B0B0C] px-2.5 py-1.5 text-xs font-bold uppercase text-[#F3EFE6] disabled:opacity-60"
                  >
                    <option value="super_admin">SUPER ADMIN</option>
                    <option value="admin">ADMIN</option>
                    <option value="editor">EDITOR</option>
                  </select>

                  {!isSelf && (
                    <button
                      type="button"
                      onClick={() => onRemoveUser(member.email)}
                      className="border border-[#AF0305]/60 px-2.5 py-1.5 text-xs font-bold uppercase text-[#AF0305] hover:bg-[#AF0305] hover:text-white"
                    >
                      {pick("Retirer", "Remove")}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ActivityLogPanel({
  logs,
  onRefresh,
}: {
  logs: AuditLogEntry[];
  onRefresh: () => void;
}) {
  const { locale, pick } = useLanguage();
  const [actorFilter, setActorFilter] = useState("all");

  const actors = Array.from(new Set(logs.map((l) => l.actor_email)));
  const filtered = logs.filter(
    (l) => actorFilter === "all" || l.actor_email === actorFilter
  );

  const actionColor = (a: AuditLogEntry["action"]) => {
    switch (a) {
      case "create":
      case "user_created":
        return "bg-emerald-700 text-white";
      case "delete":
      case "user_removed":
        return "bg-[#AF0305] text-white";
      case "login":
        return "bg-[#262523] text-[#F3EFE6]";
      default:
        return "bg-[#F3EFE6] text-[#0B0B0C]";
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#262523] pb-4">
        <div>
          <span className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.2em] uppercase text-[#AF0305]">
            <TriangleBullet className="h-2.5 w-2.5" />
            {pick("RÉTENTION AUTO : 2 MOIS", "AUTO-PURGE EVERY 2 MONTHS")}
          </span>
          <h2 className="mt-1 font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
            {pick("Journal des modifications", "Dashboard Activity Log")}
          </h2>
          <p className="text-xs text-[#A8A298]">
            {pick(
              "Historique complet de qui a modifié quoi et quand. Les entrées de plus de 2 mois sont supprimées automatiquement.",
              "Tracks who edited what and when. Entries older than 2 months are deleted automatically."
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={actorFilter}
            onChange={(e) => setActorFilter(e.target.value)}
            className="border border-[#262523] bg-[#151517] px-3 py-2 text-xs font-semibold text-[#F3EFE6]"
          >
            <option value="all">{pick("Tous les membres", "All staff")}</option>
            {actors.map((em) => (
              <option key={em} value={em}>
                {em}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onRefresh}
            className="border border-[#262523] bg-[#151517] px-3 py-2 text-xs font-bold uppercase text-[#F3EFE6] hover:border-[#AF0305]"
          >
            {pick("Actualiser", "Refresh")}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="border border-[#262523] bg-[#151517] p-6 text-xs text-[#A8A298]">
          {pick("Aucune activité enregistrée sur les 2 derniers mois.", "No activity logged in the last 2 months.")}
        </p>
      ) : (
        <div className="divide-y divide-[#262523] border border-[#262523] bg-[#151517]">
          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="grid items-center gap-3 p-4 sm:grid-cols-12"
            >
              <div className="flex items-center gap-2.5 sm:col-span-3">
                <span
                  className={`px-2 py-0.5 font-display text-[11px] font-black uppercase tracking-wider ${actionColor(
                    entry.action
                  )}`}
                >
                  {entry.action}
                </span>
                <span className="truncate text-xs font-bold text-[#F3EFE6]">
                  {entry.actor_name || entry.actor_email}
                </span>
              </div>

              <div className="sm:col-span-6 text-xs">
                <div className="font-semibold text-[#F3EFE6]">
                  {entry.target_label || entry.target_table}
                  {entry.target_table && (
                    <span className="ml-2 font-mono text-[10px] text-[#A8A298]">
                      [{entry.target_table}]
                    </span>
                  )}
                </div>
                {entry.summary && (
                  <div className="text-[#A8A298]">{entry.summary}</div>
                )}
              </div>

              <div className="text-right text-[11px] text-[#A8A298] sm:col-span-3">
                {new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(entry.created_at))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
