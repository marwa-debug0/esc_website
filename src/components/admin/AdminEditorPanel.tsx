"use client";

import { useState, type ChangeEvent } from "react";
import { uploadClubImage } from "@/lib/supabase/image-compress";
import { useLanguage } from "@/lib/i18n/context";
import { TriangleBullet } from "@/components/ui/Marks";

export interface AdminFieldDef {
  key: string;
  label: string;
  type: "text" | "textarea" | "select" | "datetime" | "date" | "number" | "checkbox";
  options?: { value: string; label: string }[];
  langGroup?: "fr" | "en";
}

export function AdminEditorPanel({
  title,
  item,
  fields,
  hasImage = true,
  imageKey = "image_url",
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

  const setField = (key: string, value: unknown) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatusMsg("");
    try {
      const url = await uploadClubImage(file, "uploads");
      setField(imageKey, url);
      setStatusMsg(pick("Image compressée et ajoutée.", "Image compressed and attached."));
    } catch {
      setStatusMsg(pick("Erreur upload image.", "Image upload error."));
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg("");
    try {
      await onSave(draft);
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
      draft[langTab === "fr" ? "description_fr" : "description_en"] ||
        draft[langTab === "fr" ? "detail_fr" : "detail_en"] ||
        draft[langTab === "fr" ? "summary_fr" : "summary_en"] ||
        draft[langTab === "fr" ? "fun_line_fr" : "fun_line_en"] ||
        draft[langTab === "fr" ? "tagline_fr" : "tagline_en"] ||
        ""
    );

  const previewImg = draft[imageKey] ? String(draft[imageKey]) : null;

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
            </div>
          ))}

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
                {pick("Photo (compression WebP auto)", "Image (auto WebP compression)")}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFile}
                disabled={uploading}
                className="block w-full text-xs text-[#A8A298] file:mr-3 file:border-0 file:bg-[#AF0305] file:px-3 file:py-1.5 file:font-display file:text-xs file:font-bold file:uppercase file:text-[#F3EFE6]"
              />
              {statusMsg && <p className="text-xs text-[#AF0305]">{statusMsg}</p>}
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
              <p className="text-xs leading-relaxed text-[#A8A298]">{previewBody}</p>
            )}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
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
            onClick={() => onDelete(String(draft.id))}
            className="border border-[#AF0305]/60 px-3.5 py-2 text-xs font-bold uppercase text-[#AF0305] hover:bg-[#AF0305] hover:text-[#F3EFE6]"
          >
            {pick("Supprimer (Admin)", "Delete (Admin)")}
          </button>
        )}
      </div>
    </div>
  );
}
