"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { GalleryAlbum } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";
import { INSTAGRAM_STATS } from "@/lib/club-links";
import { getSportLabel } from "@/lib/i18n/dictionary";
import { isItemVisible } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PageHero } from "@/components/ui/PageHero";
import { SportMark, TornCutoutPhoto, TriangleBullet } from "@/components/ui/Marks";

export function GalleryClient({ initialAlbums }: { initialAlbums: GalleryAlbum[] }) {
  const { locale, pick } = useLanguage();
  const [albums, setAlbums] = useState(initialAlbums);
  const [activeAlbum, setActiveAlbum] = useState<GalleryAlbum | null>(null);

  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setAlbums(demo.gallery_albums.filter((a) => isItemVisible(a)));
  }, []);

  return (
    <div>
      <PageHero
        eyebrow={pick("SOUVENIRS DU TERRAIN", "EVENT ALBUMS")}
        title={pick("Galerie Photo", "Photo Gallery")}
        subtitle={pick(
          "Un album par événement. Ajoutez vos vraies photos depuis /admin. Un doute sur une image ? Demande de retrait en un clic en bas de page.",
          "One album per event. Upload real shots from /admin. Need a photo removed? Use the takedown link in the footer."
        )}
        stamp={INSTAGRAM_STATS ? `${INSTAGRAM_STATS.posts}+ POSTS` : "ENSIAS T3ICH"}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        {albums.length === 0 ? (
          <div className="border border-dashed border-[#262523] bg-[#141416] p-8 text-sm text-[#A8A298]">
            {pick(
              "Aucun album photo publié pour le moment.",
              "No photo albums published yet."
            )}
          </div>
        ) : (
        <div className="grid gap-10 md:grid-cols-3">
          {albums.map((album, idx) => (
            <article key={album.id} className="space-y-4">
              <button
                type="button"
                onClick={() => setActiveAlbum(album)}
                className="block w-full text-left"
              >
                <TornCutoutPhoto
                  imageUrl={album.cover_url || album.photos[0]?.url || null}
                  alt={pick(album.title_fr, album.title_en)}
                  label={`${album.photos.length} ${pick("photos", "photos")}`}
                  backing={idx % 2 === 0 ? "red" : "paper"}
                  rotateClass={idx % 2 === 0 ? "-rotate-2" : "rotate-2"}
                  clipVariant={idx % 3 === 0 ? "a" : idx % 3 === 1 ? "b" : "c"}
                />
              </button>

              <div>
                <div className="flex items-center justify-between text-xs text-[#A8A298]">
                  <span className="flex items-center gap-1.5 font-semibold uppercase text-[#AF0305]">
                    <SportMark sport={album.sport} className="h-4 w-4" />
                    {getSportLabel(album.sport, locale)}
                  </span>
                  <span>{album.event_date}</span>
                </div>
                <h2 className="mt-1 font-display text-2xl font-black uppercase text-[#F3EFE6]">
                  {pick(album.title_fr, album.title_en)}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveAlbum(album)}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F3EFE6] underline decoration-[#AF0305] underline-offset-4"
                >
                  <TriangleBullet className="h-2 w-2 text-[#AF0305]" />
                  <span>
                    {pick("Ouvrir l'album", "Open album")} ({album.photos.length})
                  </span>
                </button>
              </div>
            </article>
          ))}
        </div>
        )}

        {/* Album drawer / lightbox */}
        {activeAlbum && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={pick(activeAlbum.title_fr, activeAlbum.title_en)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0C]/90 p-4 backdrop-blur-sm"
          >
            <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto border-2 border-[#AF0305] bg-[#151517] p-6">
              <div className="flex items-start justify-between gap-4 border-b border-[#262523] pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#AF0305]">
                    {activeAlbum.event_date}
                  </span>
                  <h3 className="font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
                    {pick(activeAlbum.title_fr, activeAlbum.title_en)}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveAlbum(null)}
                  className="border border-[#262523] bg-[#0B0B0C] px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#F3EFE6] hover:border-[#AF0305]"
                >
                  {pick("Fermer", "Close")}
                </button>
              </div>

              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {activeAlbum.photos.map((photo, i) => (
                  <div key={i} className="space-y-2 border border-[#262523] bg-[#0B0B0C] p-3">
                    {photo.url ? (
                      <img
                        src={photo.url}
                        alt={pick(photo.caption_fr, photo.caption_en)}
                        className="aspect-[4/3] w-full object-cover"
                      />
                    ) : (
                      <div className="flex aspect-[4/3] items-center justify-center bg-[#151517] text-xs font-bold uppercase tracking-widest text-[#A8A298]">
                        {pick(`Photo #${i + 1} à venir`, `Photo #${i + 1} coming soon`)}
                      </div>
                    )}
                    <p className="text-xs text-[#A8A298]">
                      {pick(photo.caption_fr, photo.caption_en)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#262523] pt-4 text-xs text-[#A8A298]">
                <span>
                  {pick("Demande de retrait photo ?", "Need a photo taken down?")}
                </span>
                <Link href="/join" className="font-bold text-[#AF0305] underline">
                  {pick("Contacter le bureau", "Contact board")}
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
