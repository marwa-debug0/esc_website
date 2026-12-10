"use client";

import { useEffect, useState } from "react";
import type { PosterItem, SportKey } from "@/lib/types";
import { SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { isItemVisible } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PageHero } from "@/components/ui/PageHero";
import { EagleMark, SportMark } from "@/components/ui/Marks";

export function PostersClient({ initialPosters }: { initialPosters: PosterItem[] }) {
  const { locale, pick } = useLanguage();
  const [posters, setPosters] = useState(initialPosters);
  const [sportFilter, setSportFilter] = useState<SportKey | "all">("all");

  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setPosters(demo.posters.filter((p) => isItemVisible(p)));
  }, []);

  const filtered = posters.filter(
    (p) => sportFilter === "all" || p.sport === sportFilter
  );

  const downloadWallpaper = (poster: PosterItem) => {
    if (poster.image_url) {
      const a = document.createElement("a");
      a.href = poster.image_url;
      a.download = `esc-poster-${poster.id}.webp`;
      a.click();
      return;
    }

    // Generate a 1080x1920 poster wallpaper for placeholder entries
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#0B0B0C";
    ctx.fillRect(0, 0, 1080, 1920);

    // Red triangle accent
    ctx.fillStyle = "#AF0305";
    ctx.beginPath();
    ctx.moveTo(540, 420);
    ctx.lineTo(940, 1180);
    ctx.lineTo(140, 1180);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#F3EFE6";
    ctx.font = "900 italic 118px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ENSIAS 3ACHT", 540, 1380);

    ctx.font = "700 42px sans-serif";
    ctx.fillStyle = "#A8A298";
    ctx.fillText(pick(poster.title_fr, poster.title_en).toUpperCase(), 540, 1470);
    ctx.fillText("SINCE 2020 • RABAT", 540, 1550);

    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `esc-wallpaper-${poster.id}.png`;
    a.click();
  };

  return (
    <div>
      <PageHero
        eyebrow={pick("ARCHIVES VISUELLES", "VISUAL ARCHIVE")}
        title={pick("Affiches & Fonds", "Poster Archive")}
        subtitle={pick(
          "Affiches de tournois et fonds d'écran ESC prêts à télécharger pour votre téléphone.",
          "Club tournament posters and phone wallpapers ready to download."
        )}
        stamp="WALLPAPERS"
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSportFilter("all")}
            className={`px-3.5 py-1.5 font-display text-xs font-extrabold uppercase tracking-widest ${
              sportFilter === "all"
                ? "bg-[#AF0305] text-[#F3EFE6]"
                : "border border-[#262523] bg-[#151517] text-[#A8A298]"
            }`}
          >
            {pick("Toutes", "All")}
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
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((poster) => (
            <article
              key={poster.id}
              className="flex flex-col justify-between border-2 border-[#262523] bg-[#151517] p-4"
            >
              <div>
                <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#262523] bg-[#0B0B0C]">
                  {poster.image_url ? (
                    <img
                      src={poster.image_url}
                      alt={pick(poster.title_fr, poster.title_en)}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="relative flex h-full w-full flex-col items-center justify-between p-5 text-center">
                      <div className="halftone-overlay pointer-events-none absolute inset-0 opacity-70" />
                      <div className="relative z-10 flex w-full items-center justify-between text-[10px] font-bold tracking-widest uppercase text-[#A8A298]">
                        <span>{poster.year}</span>
                        <span>ESC</span>
                      </div>
                      <div className="relative z-10 flex flex-col items-center gap-3">
                        <EagleMark className="h-14 w-16" />
                        <div className="font-display text-3xl font-black italic uppercase leading-none text-[#F3EFE6]">
                          ENSIAS <span className="text-[#AF0305]">3ACHT</span>
                        </div>
                        <span className="border border-[#F3EFE6]/30 bg-[#0B0B0C] px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#A8A298]">
                          POSTER PLACEHOLDER
                        </span>
                      </div>
                      <div className="relative z-10 flex items-center gap-1.5 text-xs font-bold uppercase text-[#AF0305]">
                        <SportMark sport={poster.sport} className="h-4 w-4" />
                        <span>{getSportLabel(poster.sport, locale)}</span>
                      </div>
                    </div>
                  )}
                </div>

                <h2 className="mt-3 font-display text-xl font-black uppercase text-[#F3EFE6]">
                  {pick(poster.title_fr, poster.title_en)}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => downloadWallpaper(poster)}
                className="mt-4 w-full bg-[#AF0305] px-4 py-2.5 font-display text-xs font-black tracking-widest uppercase text-[#F3EFE6] hover:bg-[#D61F22]"
              >
                {pick("Télécharger fond d'écran", "Download wallpaper")}
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
