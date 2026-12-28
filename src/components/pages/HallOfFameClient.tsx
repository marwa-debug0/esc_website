"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import type { HallOfFameEntry, SportKey } from "@/lib/types";
import type { MuseumAlumni, MuseumMemory, MuseumMvp } from "@/lib/data/museum-server";
import { SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { isItemVisible } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { uploadClubImage } from "@/lib/supabase/image-compress";
import { PageHero } from "@/components/ui/PageHero";
import { EagleMark, SportMark, TriangleBullet } from "@/components/ui/Marks";

function MvpFlipCard({ mvp }: { mvp: MuseumMvp }) {
  const { locale, pick } = useLanguage();
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="perspective-1000 w-full">
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        className="group relative block h-[340px] w-full text-left focus-visible:outline-none"
      >
        <div
          className="preserve-3d relative h-full w-full transition-transform duration-500 ease-out"
          style={{ transform: `rotateY(${flipped ? 180 : 0}deg)` }}
        >
          {/* Front */}
          <div className="backface-hidden clip-triangle-corner absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#0B0B0C] bg-[#F3EFE6] p-4 text-[#0B0B0C] shadow-[6px_6px_0_#AF0305]">
            <div className="flex items-center justify-between border-b-2 border-[#0B0B0C] pb-2">
              <span className="rounded-full bg-[#AF0305] px-2.5 py-0.5 font-display text-xs font-black uppercase text-[#F3EFE6]">
                {mvp.month_year}
              </span>
              <span className="flex items-center gap-1 text-xs font-bold uppercase text-[#0B0B0C]/75">
                <SportMark sport={mvp.sport} className="h-4 w-4 text-[#AF0305]" />
                {getSportLabel(mvp.sport, locale)}
              </span>
            </div>

            <div className="relative my-3 h-40 w-full overflow-hidden rounded-lg border-2 border-[#0B0B0C] bg-[#151517]">
              {mvp.photo_url ? (
                <img src={mvp.photo_url} alt={mvp.player_name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <EagleMark className="h-10 w-12 opacity-70" />
                </div>
              )}
              {mvp.is_record && (
                <span className="absolute top-2 left-2 bg-[#AF0305] px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-white">
                  {pick("RECORD", "RECORD")}
                </span>
              )}
            </div>

            <div>
              <h3 className="truncate font-display text-2xl font-black uppercase text-[#0B0B0C]">
                {mvp.player_name}
              </h3>
              <p className="truncate text-xs font-semibold text-[#0B0B0C]/70">
                {pick(mvp.role_label_fr, mvp.role_label_en) || pick("MVP du Mois", "MVP of the Month")}
              </p>
            </div>
          </div>

          {/* Back */}
          <div className="backface-hidden rotate-y-180 clip-triangle-corner absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-[#AF0305] bg-[#0B0B0C] p-5 text-[#F3EFE6] shadow-[6px_6px_0_#F3EFE6]">
            <div>
              <div className="flex items-center justify-between border-b border-[#262523] pb-2">
                <span className="font-display text-xs font-extrabold uppercase tracking-[0.2em] text-[#AF0305]">
                  MVP • {mvp.month_year}
                </span>
                <EagleMark className="h-5 w-6" />
              </div>
              <h3 className="mt-3 font-display text-2xl font-black uppercase">{mvp.player_name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#E6E1D6]/90">
                {pick(mvp.story_fr, mvp.story_en)}
              </p>
            </div>
            {(mvp.record_stat_fr || mvp.record_stat_en) && (
              <div className="border-t border-[#262523] pt-3 text-xs font-bold uppercase text-[#AF0305]">
                {pick(mvp.record_stat_fr, mvp.record_stat_en)}
              </div>
            )}
          </div>
        </div>
      </button>
    </div>
  );
}

export function HallOfFameClient({
  initialEntries,
  initialMvps = [],
  initialAlumni = [],
  initialMemories = [],
}: {
  initialEntries: HallOfFameEntry[];
  initialMvps?: MuseumMvp[];
  initialAlumni?: MuseumAlumni[];
  initialMemories?: MuseumMemory[];
}) {
  const { locale, pick } = useLanguage();
  const [entries, setEntries] = useState(initialEntries);
  const [sportFilter, setSportFilter] = useState<SportKey | "all">("all");
  const [yearFilter, setYearFilter] = useState<string>("all");

  // Memory form state
  const [senderName, setSenderName] = useState("");
  const [memoryYear, setMemoryYear] = useState("");
  const [story, setStory] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [memNotice, setMemNotice] = useState("");

  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setEntries(
      demo.hall_of_fame
        .filter((e) => isItemVisible(e))
        .sort((a, b) => a.year.localeCompare(b.year))
    );
  }, []);

  const allYears = useMemo(() => {
    const yrs = new Set<string>();
    entries.forEach((e) => yrs.add(e.year));
    initialMvps.forEach((m) => yrs.add(m.month_year.slice(0, 4)));
    return Array.from(yrs).filter(Boolean).sort((a, b) => b.localeCompare(a));
  }, [entries, initialMvps]);

  const filteredEntries = entries.filter(
    (e) =>
      (sportFilter === "all" || e.sport === sportFilter) &&
      (yearFilter === "all" || e.year === yearFilter)
  );
  const trophies = filteredEntries.filter((e) => e.category === "trophy");
  const milestones = filteredEntries.filter((e) => e.category === "milestone");

  const filteredMvps = initialMvps.filter(
    (m) =>
      (sportFilter === "all" || m.sport === sportFilter) &&
      (yearFilter === "all" || m.month_year.startsWith(yearFilter))
  );

  const recordsBySport = useMemo(() => {
    const map = new Map<string, MuseumMvp>();
    for (const m of filteredMvps) {
      if (m.is_record && !map.has(m.sport)) {
        map.set(m.sport, m);
      }
    }
    return Array.from(map.values());
  }, [filteredMvps]);

  const consentedAlumni = initialAlumni.filter(
    (a) => a.consent_given && a.is_published && (sportFilter === "all" || a.sport === sportFilter)
  );

  const isEmpty =
    entries.length === 0 && initialMvps.length === 0 && consentedAlumni.length === 0 && initialMemories.length === 0;

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadClubImage(file, "memories");
      setPhotoUrl(url);
    } finally {
      setUploading(false);
    }
  };

  const handleMemorySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMemNotice("");
    try {
      const res = await fetch("/api/museum/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender_name: senderName,
          memory_year: memoryYear,
          story,
          photo_url: photoUrl,
          website: honeypot,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setSenderName("");
      setMemoryYear("");
      setStory("");
      setPhotoUrl(null);
      setMemNotice(
        pick(
          "Merci ! Ton souvenir a été envoyé au bureau ESC et sera visible après validation.",
          "Thank you! Your memory was sent to the ESC board and will appear once approved."
        )
      );
    } catch {
      setMemNotice(pick("Erreur lors de l'envoi. Réessaie plus tard.", "Could not submit right now."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="2020 — 2026"
        title={pick("Musée / Hall of Fame", "Museum / Hall of Fame")}
        subtitle={pick(
          "Chronologie du club, salle des trophées, mur des MVPs, Anciens Eagles et souvenirs partagés par la communauté.",
          "Club timeline, trophy shelves, MVP wall, Anciens Eagles alumni, and community memories."
        )}
        stamp="SINCE 2020"
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 space-y-16">
        {/* Filters */}
        {(allYears.length > 0 || entries.length > 0 || initialMvps.length > 0) && (
          <div className="flex flex-wrap items-center gap-2 border-b border-[#262523] pb-5">
            <button
              type="button"
              onClick={() => setSportFilter("all")}
              className={`px-3.5 py-1.5 font-display text-xs font-extrabold uppercase tracking-widest ${
                sportFilter === "all"
                  ? "bg-[#AF0305] text-[#F3EFE6]"
                  : "border border-[#262523] bg-[#151517] text-[#A8A298]"
              }`}
            >
              {pick("Tous sports", "All sports")}
            </button>
            {SPORTS_META.map((sp) => (
              <button
                key={sp.key}
                type="button"
                onClick={() => setSportFilter(sp.key)}
                className={`px-3.5 py-1.5 font-display text-xs font-extrabold uppercase tracking-widest ${
                  sportFilter === sp.key
                    ? "bg-[#AF0305] text-[#F3EFE6]"
                    : "border border-[#262523] bg-[#151517] text-[#A8A298]"
                }`}
              >
                {pick(sp.name_fr, sp.name_en)}
              </button>
            ))}

            {allYears.length > 0 && (
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                aria-label={pick("Filtrer par année", "Filter by year")}
                className="ml-auto border border-[#262523] bg-[#151517] px-3 py-1.5 text-xs font-bold uppercase text-[#F3EFE6]"
              >
                <option value="all">{pick("Toutes années", "All years")}</option>
                {allYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {isEmpty && (
          <div className="border-2 border-dashed border-[#262523] bg-[#141416] p-10 text-center space-y-2">
            <EagleMark className="mx-auto h-10 w-12 opacity-70" />
            <h2 className="font-display text-3xl font-black uppercase text-[#F3EFE6]">
              {pick("Le musée est prêt à se remplir", "The museum is ready for club history")}
            </h2>
            <p className="mx-auto max-w-lg text-sm text-[#A8A298]">
              {pick(
                "Aucun trophée, MVP ou souvenir publié pour le moment. Les membres du bureau peuvent les ajouter depuis /admin → Musée, ou tu peux envoyer un souvenir ci-dessous !",
                "No trophies, MVPs, or memories published yet. Board staff can add them from /admin → Museum, or you can send a memory below!"
              )}
            </p>
          </div>
        )}

        {/* Record Highlights per Sport */}
        {recordsBySport.length > 0 && (
          <div className="space-y-4">
            <h2 className="flex items-center gap-2 font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
              <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
              {pick("Records par discipline", "Records by Sport")}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recordsBySport.map((rec) => (
                <div key={rec.id} className="border-2 border-[#AF0305] bg-[#151517] p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold uppercase text-[#AF0305]">
                    <span>{getSportLabel(rec.sport, locale)}</span>
                    <span>{rec.month_year}</span>
                  </div>
                  <div className="font-display text-2xl font-black uppercase text-[#F3EFE6]">
                    {rec.player_name}
                  </div>
                  <p className="text-xs text-[#E6E1D6]/85">
                    {pick(rec.record_stat_fr || rec.story_fr, rec.record_stat_en || rec.story_en)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Trophy Room grouped by sport */}
        {trophies.length > 0 && (
          <div className="space-y-6">
            <h2 className="flex items-center gap-2 font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
              <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
              {pick("Salle des Trophées", "Trophy Room")}
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              {trophies.map((item) => (
                <article
                  key={item.id}
                  className="clip-triangle-corner border-2 border-[#262523] bg-[#151517] p-6"
                >
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={pick(item.title_fr, item.title_en)}
                      className="mb-4 aspect-[16/9] w-full object-cover"
                    />
                  )}
                  <div className="flex items-center justify-between">
                    <span className="bg-[#AF0305] px-2.5 py-0.5 font-display text-sm font-black italic text-[#F3EFE6]">
                      {item.year}
                    </span>
                    <span className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#A8A298]">
                      <SportMark sport={item.sport} className="h-4 w-4 text-[#AF0305]" />
                      {getSportLabel(item.sport, locale)}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-black uppercase text-[#F3EFE6]">
                    {pick(item.title_fr, item.title_en)}
                  </h3>
                  <p className="mt-2 text-sm text-[#A8A298]">
                    {pick(item.detail_fr, item.detail_en)}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* MVP Wall */}
        {filteredMvps.length > 0 && (
          <div className="space-y-6">
            <h2 className="flex items-center gap-2 font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
              <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
              {pick("Mur des MVPs", "MVP Wall")}
            </h2>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMvps.map((mvp) => (
                <MvpFlipCard key={mvp.id} mvp={mvp} />
              ))}
            </div>
          </div>
        )}

        {/* Timeline 2020 to Now */}
        {milestones.length > 0 && (
          <div>
            <h2 className="flex items-center gap-2 font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
              <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
              {pick("Chronologie 2020 → Aujourd'hui", "Timeline 2020 → Now")}
            </h2>
            <div className="mt-8 border-l-2 border-[#AF0305] pl-6 space-y-8">
              {milestones.map((entry) => (
                <div key={entry.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[33px] top-1.5 flex h-4 w-4 items-center justify-center bg-[#0B0B0C]"
                  >
                    <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
                  </span>
                  <div className="font-display text-2xl font-black italic text-[#AF0305]">
                    {entry.year}
                  </div>
                  <h3 className="font-display text-2xl font-bold uppercase text-[#F3EFE6]">
                    {pick(entry.title_fr, entry.title_en)}
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm text-[#A8A298]">
                    {pick(entry.detail_fr, entry.detail_en)}
                  </p>
                  {entry.image_url && (
                    <img
                      src={entry.image_url}
                      alt={pick(entry.title_fr, entry.title_en)}
                      className="mt-3 max-w-md border border-[#262523] object-cover"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Anciens Eagles (Alumni with consent === true only) */}
        {consentedAlumni.length > 0 && (
          <div className="space-y-6">
            <h2 className="flex items-center gap-2 font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
              <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
              {pick("Anciens Eagles", "Anciens Eagles (Alumni)")}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {consentedAlumni.map((al) => (
                <article
                  key={al.id}
                  className="border-2 border-[#262523] bg-[#151517] p-5 space-y-3"
                >
                  <div className="flex items-center gap-4">
                    {al.photo_url ? (
                      <img
                        src={al.photo_url}
                        alt={al.name}
                        className="h-14 w-14 border border-[#AF0305] object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center border border-[#AF0305] bg-[#0B0B0C] font-display text-lg font-black">
                        {al.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h3 className="font-display text-xl font-black uppercase text-[#F3EFE6]">
                        {al.name}
                      </h3>
                      <p className="text-xs text-[#AF0305] font-bold uppercase">
                        {al.promo_year} • {getSportLabel(al.sport, locale)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-[#A8A298]">
                    {pick(al.current_role_fr, al.current_role_en)}
                  </p>
                  {al.linkedin_url && (
                    <a
                      href={al.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs font-bold uppercase tracking-wider text-[#F3EFE6] underline decoration-[#AF0305] underline-offset-4 hover:text-[#AF0305]"
                    >
                      LinkedIn ↗
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Approved Community Memories */}
        {initialMemories.length > 0 && (
          <div className="space-y-6">
            <h2 className="flex items-center gap-2 font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
              <TriangleBullet className="h-3 w-3 text-[#AF0305]" />
              {pick("Souvenirs de la communauté", "Community Memories")}
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {initialMemories.map((mem) => (
                <article key={mem.id} className="border border-[#262523] bg-[#151517] p-5 space-y-3">
                  {mem.photo_url && (
                    <img
                      src={mem.photo_url}
                      alt={mem.sender_name}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  )}
                  <p className="text-sm leading-relaxed text-[#E6E1D6]/90">{mem.story}</p>
                  <div className="text-xs font-bold uppercase text-[#AF0305]">
                    {mem.sender_name} {mem.memory_year ? `• ${mem.memory_year}` : ""}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Send Us a Memory Form (with honeypot) */}
        <form
          onSubmit={handleMemorySubmit}
          className="border-2 border-[#AF0305] bg-[#151517] p-6 sm:p-8 space-y-4"
        >
          <div>
            <span className="font-display text-xs font-extrabold tracking-[0.2em] uppercase text-[#AF0305]">
              {pick("CONTRIBUER AU MUSÉE", "CONTRIBUTE TO THE MUSEUM")}
            </span>
            <h2 className="mt-1 font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
              {pick("Envoyer un souvenir", "Send us a memory")}
            </h2>
            <p className="mt-1 text-sm text-[#A8A298]">
              {pick(
                "Partage une photo ou une anecdote ESC. Elle apparaîtra après validation par le bureau.",
                "Share a photo or an ESC story. It stays hidden until a staff member approves it."
              )}
            </p>
          </div>

          {memNotice && (
            <div className="border border-[#AF0305] bg-[#AF0305]/15 p-3 text-sm text-[#F3EFE6]">
              {memNotice}
            </div>
          )}

          {/* Honeypot field — hidden from humans */}
          <div className="hidden" aria-hidden="true">
            <label>
              Website
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                {pick("Ton nom", "Your name")}
              </label>
              <input
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                {pick("Année / Promo", "Year / Class")}
              </label>
              <input
                value={memoryYear}
                onChange={(e) => setMemoryYear(e.target.value)}
                placeholder="2024"
                className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
              {pick("Ton souvenir / histoire", "Your story")}
            </label>
            <textarea
              required
              rows={3}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              className="mt-1 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
              {pick("Photo (optionnel)", "Photo (optional)")}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              disabled={uploading}
              className="mt-1.5 block w-full text-xs text-[#A8A298] file:mr-3 file:border-0 file:bg-[#AF0305] file:px-3 py-1.5 file:font-display file:text-xs file:font-bold file:uppercase file:text-[#F3EFE6]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || uploading}
            className="rounded-full bg-[#AF0305] px-6 py-3 font-display text-sm font-black uppercase tracking-wider text-white hover:bg-[#D61F22] disabled:opacity-60"
          >
            {submitting
              ? pick("Envoi...", "Sending...")
              : pick("Envoyer au bureau", "Submit memory")}
          </button>
        </form>
      </section>
    </div>
  );
}
