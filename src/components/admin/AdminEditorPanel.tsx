"use client";

import { useState, type ChangeEvent } from "react";
import type { PlayerAbilityStat } from "@/lib/types";
import { uploadClubImage } from "@/lib/supabase/image-compress";
import { useLanguage } from "@/lib/i18n/context";
import { TriangleBullet } from "@/components/ui/Marks";

export interface AdminFieldDef {
  key: string;
  label: string;
  type: "text" | "textarea" | "select" | "datetime" | "date" | "number" | "checkbox" | "color";
  options?: { value: string; label: string }[];
  langGroup?: "fr" | "en";
}

export function AdminEditorPanel({
  title,
  item,
  fields,
  hasImage = true,
  imageKey = "image_url",
  secondaryImageKey,
  galleryKey,
  abilityKey,
  hasDates = true,
  hasPublish = true,
  canDelete = false,
  onSave,
  onDelete,
  onCancel,
}: {
  title: string;
  item: Record<string, unknown>;
  fields: AdminFieldDef[];
  hasImage?: boolean;
  imageKey?: string;
  secondaryImageKey?: string;
  galleryKey?: string;
  abilityKey?: string;
  hasDates?: boolean;
  hasPublish?: boolean;
  canDelete?: boolean;
  onSave: (updated: Record<string, unknown>) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onCancel: () => void;
}) {
  const { pick } = useLanguage();
  const [draft, setDraft] = useState<Record<string, unknown>>({ ...item });
  const [langTab, setLangTab] = useState<"fr" | "en">("fr");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const setField = (key: string, value: unknown) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleFile = async (e: ChangeEvent<HTMLInputElement>, targetKey = imageKey) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatusMsg("");
    try {
      const url = await uploadClubImage(file, "uploads");
      setField(targetKey, url);
      setStatusMsg(pick("Image compressée et ajoutée.", "Image compressed and attached."));
    } catch {
      setStatusMsg(pick("Erreur upload image.", "Image upload error."));
    } finally {
      setUploading(false);
    }
  };

  const handleGalleryFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!galleryKey) return;
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setStatusMsg("");
    try {
      const urls = await Promise.all(files.map((f) => uploadClubImage(f, "articles")));
      const existing = Array.isArray(draft[galleryKey]) ? (draft[galleryKey] as string[]) : [];
      setField(galleryKey, [...existing, ...urls]);
      setStatusMsg(
        pick(
          `${urls.length} photo(s) compressée(s) et ajoutée(s) à l'article.`,
          `${urls.length} photo(s) compressed and added to article.`
        )
      );
    } catch {
      setStatusMsg(pick("Erreur upload photos.", "Photo upload error."));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeGalleryPhoto = (idx: number) => {
    if (!galleryKey) return;
    const existing = Array.isArray(draft[galleryKey]) ? (draft[galleryKey] as string[]) : [];
    setField(
      galleryKey,
      existing.filter((_, i) => i !== idx)
    );
  };

  const extractErrorText = (err: unknown): string => {
    if (err instanceof Error && err.message) return err.message;
    if (err && typeof err === "object" && "message" in err) {
      return String((err as { message?: unknown }).message || "Save failed");
    }
    return String(err || "Save failed");
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg("");
    setErrorMsg("");
    try {
      await onSave(draft);
    } catch (err) {
      setErrorMsg(extractErrorText(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!onDelete) return;
    setSaving(true);
    setErrorMsg("");
    try {
      await onDelete(id);
    } catch (err) {
      setErrorMsg(extractErrorText(err));
    } finally {
      setSaving(false);
    }
  };

  const previewTitle =
    String(
      draft[langTab === "fr" ? "title_fr" : "title_en"] ||
        draft.name ||
        draft[langTab === "fr" ? "competition_fr" : "competition_en"] ||
        "Aperçu"
    );

  const previewBody =
    String(
      draft[langTab === "fr" ? "article_fr" : "article_en"] ||
        draft[langTab === "fr" ? "description_fr" : "description_en"] ||
        draft[langTab === "fr" ? "detail_fr" : "detail_en"] ||
        draft[langTab === "fr" ? "summary_fr" : "summary_en"] ||
        draft[langTab === "fr" ? "fun_line_fr" : "fun_line_en"] ||
        draft[langTab === "fr" ? "tagline_fr" : "tagline_en"] ||
        ""
    );

  const previewImg = draft[imageKey] ? String(draft[imageKey]) : null;
  const galleryPhotos =
    galleryKey && Array.isArray(draft[galleryKey]) ? (draft[galleryKey] as string[]) : [];
  const abilityStats =
    abilityKey && Array.isArray(draft[abilityKey])
      ? (draft[abilityKey] as PlayerAbilityStat[])
      : [];

  const updateAbility = (idx: number, patch: Partial<PlayerAbilityStat>) => {
    if (!abilityKey) return;
    const next = abilityStats.map((st, i) => (i === idx ? { ...st, ...patch } : st));
    setField(abilityKey, next);
  };

  const toLocalInput = (iso: unknown) => {
    if (!iso || typeof iso !== "string") return "";
    return iso.slice(0, 16);
  };

  const sharedFields = fields.filter((f) => !f.langGroup);
  const langFields = fields.filter((f) => f.langGroup === langTab);

  return (
    <div className="border-2 border-[#AF0305] bg-[#151517] p-4 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262523] pb-3">
        <h3 className="font-display text-2xl font-black italic uppercase text-[#F3EFE6]">
          {title}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="border border-[#262523] bg-[#0B0B0C] px-3 py-1.5 text-xs font-bold uppercase text-[#A8A298] hover:text-[#F3EFE6]"
        >
          {pick("Fermer", "Close")}
        </button>
      </div>

      {/* Draft / Published switch */}
      {hasPublish && (
        <label className="flex items-center justify-between border border-[#262523] bg-[#0B0B0C] p-3">
          <div>
            <div className="font-display text-sm font-black uppercase text-[#F3EFE6]">
              {draft.is_published
                ? pick("Statut : Publié", "Status: Published")
                : pick("Statut : Brouillon", "Status: Draft")}
            </div>
            <div className="text-[11px] text-[#A8A298]">
              {pick(
                "Les brouillons restent cachés du public.",
                "Drafts remain hidden from public pages."
              )}
            </div>
          </div>
          <input
            type="checkbox"
            checked={Boolean(draft.is_published)}
            onChange={(e) => setField("is_published", e.target.checked)}
            className="h-5 w-5 accent-[#AF0305]"
          />
        </label>
      )}

      {/* FR / EN Switch for bilingual inputs */}
      {fields.some((f) => f.langGroup) && (
        <div className="flex gap-2">
          {(["fr", "en"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLangTab(l)}
              className={`flex-1 py-2 font-display text-sm font-black uppercase tracking-widest ${
                langTab === l
                  ? "bg-[#AF0305] text-[#F3EFE6]"
                  : "border border-[#262523] bg-[#0B0B0C] text-[#A8A298]"
              }`}
            >
              {l === "fr" ? "Français (FR)" : "English (EN)"}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form Inputs */}
        <div className="space-y-4 lg:col-span-7">
          {[...langFields, ...sharedFields].map((field) => (
            <div key={field.key}>
              {field.type !== "checkbox" && (
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                  {field.label}
                </label>
              )}

              {field.type === "text" && (
                <input
                  value={String(draft[field.key] ?? "")}
                  onChange={(e) => setField(field.key, e.target.value)}
                  className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
                />
              )}

              {field.type === "number" && (
                <input
                  type="number"
                  value={Number(draft[field.key] ?? 0)}
                  onChange={(e) => setField(field.key, Number(e.target.value))}
                  className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
                />
              )}

              {field.type === "date" && (
                <input
                  type="date"
                  value={String(draft[field.key] ?? "")}
                  onChange={(e) => setField(field.key, e.target.value)}
                  className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
                />
              )}

              {field.type === "datetime" && (
                <input
                  type="datetime-local"
                  value={toLocalInput(draft[field.key])}
                  onChange={(e) =>
                    setField(
                      field.key,
                      e.target.value ? new Date(e.target.value).toISOString() : null
                    )
                  }
                  className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
                />
              )}

              {field.type === "textarea" && (
                <textarea
                  rows={3}
                  value={String(draft[field.key] ?? "")}
                  onChange={(e) => setField(field.key, e.target.value)}
                  className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
                />
              )}

              {field.type === "select" && (
                <select
                  value={String(draft[field.key] ?? "")}
                  onChange={(e) => setField(field.key, e.target.value)}
                  className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2 text-sm text-[#F3EFE6]"
                >
                  {field.options?.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              )}

              {field.type === "checkbox" && (
                <label className="flex items-center gap-2.5 pt-1 text-xs font-semibold uppercase text-[#F3EFE6]">
                  <input
                    type="checkbox"
                    checked={Boolean(draft[field.key])}
                    onChange={(e) => setField(field.key, e.target.checked)}
                    className="h-4 w-4 accent-[#AF0305]"
                  />
                  <span>{field.label}</span>
                </label>
              )}

              {field.type === "color" && (
                <div className="mt-1 flex items-center gap-3">
                  <input
                    type="color"
                    value={String(draft[field.key] || "#AF0305")}
                    onChange={(e) => setField(field.key, e.target.value)}
                    className="h-9 w-12 cursor-pointer border border-[#262523] bg-[#0B0B0C]"
                  />
                  <input
                    value={String(draft[field.key] || "#AF0305")}
                    onChange={(e) => setField(field.key, e.target.value)}
                    className="w-32 border border-[#262523] bg-[#0B0B0C] px-2.5 py-1.5 font-mono text-xs text-[#F3EFE6]"
                  />
                </div>
              )}
            </div>
          ))}

          {/* Haikyuu 6-Parameter Radar Editor */}
          {abilityKey && abilityStats.length > 0 && (
            <div className="border-t border-[#262523] pt-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#AF0305]">
                  {pick(
                    "Diagramme Radar — 6 Aptitudes (1 à 5)",
                    "Ability Radar — 6 Parameters (1–5)"
                  )}
                </span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {abilityStats.map((st, idx) => (
                  <div
                    key={idx}
                    className="border border-[#262523] bg-[#0B0B0C] p-2.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        value={langTab === "fr" ? st.label_fr : st.label_en}
                        onChange={(e) =>
                          updateAbility(
                            idx,
                            langTab === "fr"
                              ? { label_fr: e.target.value }
                              : { label_en: e.target.value }
                          )
                        }
                        placeholder={langTab === "fr" ? "Nom stat (FR)" : "Stat name (EN)"}
                        className="w-full border border-[#262523] bg-[#151517] px-2 py-1 text-xs font-semibold text-[#F3EFE6]"
                      />
                      <span className="shrink-0 font-display text-lg font-black text-[#AF0305]">
                        {st.value}/5
                      </span>
                    </div>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => updateAbility(idx, { value: n })}
                          className={`flex-1 py-1 font-display text-xs font-black ${
                            st.value === n
                              ? "bg-[#AF0305] text-white"
                              : "bg-[#151517] text-[#A8A298] hover:text-[#F3EFE6]"
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Optional Start / End auto show-hide dates */}
          {hasDates && (
            <div className="grid gap-3 border-t border-[#262523] pt-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A8A298]">
                  {pick("Début (auto-affichage)", "Start date (auto show)")}
                </label>
                <input
                  type="datetime-local"
                  value={toLocalInput(draft.starts_at)}
                  onChange={(e) =>
                    setField(
                      "starts_at",
                      e.target.value ? new Date(e.target.value).toISOString() : null
                    )
                  }
                  className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-2.5 py-2 text-xs text-[#F3EFE6]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A8A298]">
                  {pick("Fin (auto-masquage)", "End date (auto hide)")}
                </label>
                <input
                  type="datetime-local"
                  value={toLocalInput(draft.ends_at)}
                  onChange={(e) =>
                    setField(
                      "ends_at",
                      e.target.value ? new Date(e.target.value).toISOString() : null
                    )
                  }
                  className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-2.5 py-2 text-xs text-[#F3EFE6]"
                />
              </div>
            </div>
          )}

          {/* Compressed Image Upload */}
          {hasImage && (
            <div className="border-t border-[#262523] pt-3 space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                {pick("Photo principale (compression WebP auto)", "Main image (auto WebP compression)")}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFile(e, imageKey)}
                disabled={uploading}
                className="block w-full text-xs text-[#A8A298] file:mr-3 file:border-0 file:bg-[#AF0305] file:px-3 file:py-1.5 file:font-display file:text-xs file:font-bold file:uppercase file:text-[#F3EFE6]"
              />
              {secondaryImageKey && (
                <div className="pt-2 space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                    {pick("Photo dos de la tenue (optionnel)", "Back view image (optional)")}
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFile(e, secondaryImageKey)}
                    disabled={uploading}
                    className="block w-full text-xs text-[#A8A298] file:mr-3 file:border-0 file:bg-[#F3EFE6] file:px-3 file:py-1.5 file:font-display file:text-xs file:font-bold file:uppercase file:text-[#0B0B0C]"
                  />
                </div>
              )}
              {statusMsg && <p className="text-xs text-[#AF0305]">{statusMsg}</p>}
            </div>
          )}

          {/* Multi-Photo Upload for Event Articles */}
          {galleryKey && (
            <div className="border-t border-[#262523] pt-3 space-y-3">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                {pick(
                  "Photos de l'article (plusieurs images possibles)",
                  "Article photos (multiple images supported)"
                )}
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleGalleryFiles}
                disabled={uploading}
                className="block w-full text-xs text-[#A8A298] file:mr-3 file:border-0 file:bg-[#F3EFE6] file:px-3 file:py-1.5 file:font-display file:text-xs file:font-bold file:uppercase file:text-[#0B0B0C]"
              />
              {galleryPhotos.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {galleryPhotos.map((url, idx) => (
                    <div key={`${url.slice(0, 24)}-${idx}`} className="relative border border-[#262523] bg-[#0B0B0C]">
                      <img src={url} alt={`Article ${idx + 1}`} className="aspect-[4/3] w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeGalleryPhoto(idx)}
                        className="absolute top-1 right-1 bg-[#AF0305] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#F3EFE6]"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Live Preview Panel */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 border-2 border-dashed border-[#262523] bg-[#0B0B0C] p-4 space-y-3">
            <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.2em] uppercase text-[#AF0305]">
              <span className="flex items-center gap-1.5">
                <TriangleBullet className="h-2 w-2" />
                {pick("APERÇU EN DIRECT", "LIVE PREVIEW")} ({langTab.toUpperCase()})
              </span>
              <span>{draft.is_published ? "LIVE" : "DRAFT"}</span>
            </div>

            {previewImg && (
              <img
                src={previewImg}
                alt="Preview"
                className="halftone-photo aspect-[16/10] w-full border border-[#262523] object-cover"
              />
            )}

            <div className="font-display text-2xl font-black uppercase text-[#F3EFE6]">
              {previewTitle}
            </div>
            {previewBody && (
              <p className="whitespace-pre-line text-xs leading-relaxed text-[#A8A298] line-clamp-6">
                {previewBody}
              </p>
            )}
            {galleryPhotos.length > 0 && (
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#AF0305]">
                +{galleryPhotos.length} {pick("photo(s) dans l'article", "photo(s) in article")}
              </div>
            )}
            {abilityStats.length > 0 && (
              <div className="border-t border-[#262523] pt-2 text-[11px] text-[#A8A298]">
                <div className="mb-1 font-bold uppercase text-[#F3EFE6]">
                  {pick("Aptitudes (sur 5) :", "Ability Radar:")}
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {abilityStats.map((st, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{langTab === "fr" ? st.label_fr : st.label_en}</span>
                      <strong className="text-[#AF0305]">{st.value}/5</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      {errorMsg && (
        <div className="border-2 border-[#AF0305] bg-[#AF0305]/15 px-4 py-3 text-xs font-semibold text-[#F3EFE6]">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#262523] pt-4">
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || uploading}
            className="bg-[#AF0305] px-6 py-2.5 font-display text-sm font-black uppercase tracking-wider text-[#F3EFE6] hover:bg-[#D61F22] disabled:opacity-60"
          >
            {saving ? pick("Enregistrement...", "Saving...") : pick("Enregistrer", "Save")}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="border border-[#262523] px-4 py-2.5 text-xs font-bold uppercase text-[#A8A298]"
          >
            {pick("Annuler", "Cancel")}
          </button>
        </div>

        {canDelete && onDelete && typeof draft.id === "string" && (
          <button
            type="button"
            onClick={() => handleDelete(String(draft.id))}
            disabled={saving}
            className="border border-[#AF0305]/60 px-3.5 py-2 text-xs font-bold uppercase text-[#AF0305] hover:bg-[#AF0305] hover:text-[#F3EFE6] disabled:opacity-60"
          >
            {pick("Supprimer (Admin)", "Delete (Admin)")}
          </button>
        )}
      </div>
    </div>
  );
}
