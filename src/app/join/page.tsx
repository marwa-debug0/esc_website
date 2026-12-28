"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import type { SportKey } from "@/lib/types";
import { SPORTS_META } from "@/data/seed";
import { useLanguage } from "@/lib/i18n/context";
import { CLUB_LINKS } from "@/lib/club-links";
import { submitJoinRequest } from "@/lib/data/repository";
import { PageHero } from "@/components/ui/PageHero";
import { TriangleBullet } from "@/components/ui/Marks";

function JoinFormContent() {
  const searchParams = useSearchParams();
  const initialSport = (searchParams.get("sport") as SportKey) || "volleyball";
  const { pick } = useLanguage();

  const [fullName, setFullName] = useState("");
  const [promoYear, setPromoYear] = useState<"1A" | "2A" | "3A">("1A");
  const [sport, setSport] = useState<SportKey>(
    SPORTS_META.some((s) => s.key === initialSport) ? initialSport : "volleyball"
  );
  const [level, setLevel] = useState<"beginner" | "intermediate" | "competitive">("intermediate");
  const [whatsapp, setWhatsapp] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const igUrl = CLUB_LINKS.instagram;
  const waUrl = CLUB_LINKS.whatsapp;
  const liUrl = CLUB_LINKS.linkedin;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await submitJoinRequest({
        full_name: fullName.trim(),
        promo_year: promoYear,
        sport,
        level,
        whatsapp: whatsapp.trim(),
        note: note.trim(),
      });
      setSubmitted(true);
      setFullName("");
      setWhatsapp("");
      setNote("");
    } catch {
      setError(
        pick(
          "Erreur lors de l'envoi. Écris-nous directement sur Instagram !",
          "Submission error. Message us directly on Instagram!"
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Direct Message Options */}
        <div className="lg:col-span-5 space-y-6">
          <div className="border-2 border-[#AF0305] bg-[#151517] p-6 space-y-4">
            <span className="inline-block bg-[#AF0305] px-2.5 py-0.5 font-display text-xs font-black tracking-widest uppercase text-[#F3EFE6]">
              {pick("OPTION RAPIDE", "FASTEST WAY")}
            </span>
            <h2 className="font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
              {pick("Un message et tu joues", "Send a message & you're in")}
            </h2>
            <p className="text-sm leading-relaxed text-[#A8A298]">
              {waUrl
                ? pick(
                    "Option principale : écris-nous sur WhatsApp ou Instagram DM. Le formulaire ci-dessous reste disponible en secours.",
                    "Primary option: message us on WhatsApp or Instagram DM. The quick form below is always here as backup."
                  )
                : pick(
                    "Option principale : écris-nous sur Instagram DM (ou LinkedIn). Le formulaire ci-dessous reste disponible en secours.",
                    "Primary option: message us on Instagram DM (or LinkedIn). The quick form below is always here as backup."
                  )}
            </p>

            <div className="space-y-3 pt-2">
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-between bg-[#AF0305] px-4 py-3.5 font-display text-sm font-black uppercase tracking-wider text-[#F3EFE6] hover:bg-[#D61F22]"
                >
                  <span>WhatsApp ESC</span>
                  <TriangleBullet className="h-2.5 w-2.5 rotate-90" />
                </a>
              )}

              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex w-full items-center justify-between px-4 py-3.5 font-display text-sm font-black uppercase tracking-wider ${
                  waUrl
                    ? "bg-[#F3EFE6] text-[#0B0B0C] hover:bg-[#AF0305] hover:text-[#F3EFE6]"
                    : "bg-[#AF0305] text-[#F3EFE6] hover:bg-[#D61F22]"
                }`}
              >
                <span>Instagram DM</span>
                <TriangleBullet className="h-2.5 w-2.5 rotate-90" />
              </a>

              <a
                href={liUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-between border border-[#262523] bg-[#0B0B0C] px-4 py-3 font-display text-sm font-bold uppercase tracking-wider text-[#F3EFE6] hover:border-[#AF0305]"
              >
                <span>LinkedIn ENSIAS Sports Club</span>
                <TriangleBullet className="h-2.5 w-2.5 rotate-90 text-[#AF0305]" />
              </a>
            </div>
          </div>
        </div>

        {/* Short Tryout Form (Backup) */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="border-2 border-[#262523] bg-[#151517] p-6 space-y-4"
          >
            <h2 className="font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
              {pick("Formulaire Rapide (option secours)", "Quick Join Form (backup option)")}
            </h2>

            {submitted && (
              <div className="border-2 border-[#AF0305] bg-[#AF0305]/15 p-4 text-sm text-[#F3EFE6]">
                <strong className="font-display uppercase tracking-wider">
                  {pick("Bienvenue dans la meute !", "Welcome to the Eagles!")}
                </strong>{" "}
                {pick(
                  "Ta demande a bien été transmise au respo de section.",
                  "Your request has been sent to the sport lead."
                )}
              </div>
            )}

            {error && (
              <div className="border border-[#AF0305] p-3 text-xs text-[#AF0305]">{error}</div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                  {pick("Nom complet", "Full Name")}
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex: Salma / Youssef"
                  className="mt-1.5 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                  {pick("Promo", "Promo Year")}
                </label>
                <select
                  value={promoYear}
                  onChange={(e) => setPromoYear(e.target.value as "1A" | "2A" | "3A")}
                  className="mt-1.5 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
                >
                  <option value="1A">1A</option>
                  <option value="2A">2A</option>
                  <option value="3A">3A</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                  {pick("Discipline", "Sport")}
                </label>
                <select
                  value={sport}
                  onChange={(e) => setSport(e.target.value as SportKey)}
                  className="mt-1.5 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
                >
                  {SPORTS_META.map((sp) => (
                    <option key={sp.key} value={sp.key}>
                      {pick(sp.name_fr, sp.name_en)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                  {pick("Niveau", "Level")}
                </label>
                <select
                  value={level}
                  onChange={(e) =>
                    setLevel(e.target.value as "beginner" | "intermediate" | "competitive")
                  }
                  className="mt-1.5 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
                >
                  <option value="beginner">{pick("Débutant / Loisir", "Beginner / Casual")}</option>
                  <option value="intermediate">{pick("Régulier", "Intermediate")}</option>
                  <option value="competitive">
                    {pick("Compétition / Équipe École", "Competitive / School Team")}
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                WhatsApp
              </label>
              <input
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+212 6..."
                className="mt-1.5 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                {pick("Message (optionnel)", "Note (optional)")}
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={pick(
                  "Poste préféré, dispos, ou demande de retrait photo...",
                  "Preferred position, schedule, or photo takedown request..."
                )}
                className="mt-1.5 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="clip-triangle-corner w-full bg-[#AF0305] px-6 py-3.5 font-display text-lg font-black italic tracking-wider uppercase text-[#F3EFE6] hover:bg-[#D61F22] disabled:opacity-60"
            >
              {submitting
                ? pick("Envoi en cours...", "Submitting...")
                : pick("Rejoindre ENSIAS Sports Club", "Join ENSIAS Sports Club")}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default function JoinPage() {
  const { t, pick } = useLanguage();
  return (
    <div>
      <PageHero
        eyebrow={pick("REJOINDRE LE CLUB", "JOIN ESC")}
        title={pick("Rejoins l'Aigle", "Join the Eagles")}
        subtitle={pick(
          "Ambiance chaleureuse sur le campus, engagement sérieux en match. Envoie un message et viens jouer dès cette semaine.",
          "Warm welcome on campus, serious grit on matchday. Send a message and come play this week."
        )}
        stamp="ENSIAS T3ICH"
      />
      <Suspense fallback={<div className="p-10 text-center text-sm text-[#A8A298]">Loading...</div>}>
        <JoinFormContent />
      </Suspense>

      {/* FAQ Section */}
      <section aria-labelledby="heading-join-faq" className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <div className="border-t border-[#262523] pt-12">
          <span className="font-display text-xs font-extrabold tracking-[0.22em] uppercase text-[#AF0305]">
            {t.joinFaq.eyebrow}
          </span>
          <h2
            id="heading-join-faq"
            className="mt-1 font-display text-3xl font-black italic uppercase text-[#F3EFE6] sm:text-4xl"
          >
            {t.joinFaq.title}
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {t.joinFaq.items.map((item) => (
              <div
                key={item.q}
                className="border-2 border-[#262523] bg-[#151517] p-5 space-y-2"
              >
                <h3 className="font-display text-xl font-black uppercase text-[#F3EFE6]">
                  {item.q}
                </h3>
                <p className="text-sm leading-relaxed text-[#A8A298]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
