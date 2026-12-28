"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { ClubStat, SponsorItem } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";
import { CLUB_LINKS, INSTAGRAM_STATS, toMailtoHref } from "@/lib/club-links";
import { isItemVisible, isPlaceholderItem, submitSponsorInquiry } from "@/lib/data/repository";
import { readDemoStore } from "@/lib/data/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PageHero } from "@/components/ui/PageHero";
import { TriangleBullet } from "@/components/ui/Marks";

export function SponsorsClient({
  initialSponsors,
  stats,
}: {
  initialSponsors: SponsorItem[];
  stats: ClubStat[];
}) {
  const { pick } = useLanguage();
  const [sponsors, setSponsors] = useState(initialSponsors);
  const [org, setOrg] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isSupabaseConfigured()) return;
    const demo = readDemoStore();
    setSponsors(demo.sponsors.filter((s) => isItemVisible(s)));
  }, []);

  const realStats = stats.filter((s) => s.is_real && !isPlaceholderItem(s));

  const deliverables = [
    {
      title_fr: "Visibilité Maillots",
      title_en: "Jersey Visibility",
      desc_fr:
        "Logo officiel de votre marque imprimé sur les maillots portés par nos équipes lors des matchs campus et des compétitions inter-écoles.",
      desc_en:
        "Official brand placement printed on our school team jerseys worn at campus games and inter-school competitions.",
    },
    {
      title_fr: "Audience Étudiante Ingénieurs",
      title_en: "Engineering Campus Reach",
      desc_fr: INSTAGRAM_STATS
        ? `Accès direct aux étudiants 1A, 2A et 3A de l'ENSIAS à Rabat via nos événements et notre communauté Instagram (${INSTAGRAM_STATS.followers.toLocaleString("fr-FR")} abonnés, ${INSTAGRAM_STATS.posts} publications).`
        : "Accès direct aux étudiants 1A, 2A et 3A de l'ENSIAS à Rabat via nos événements et nos réseaux sociaux.",
      desc_en: INSTAGRAM_STATS
        ? `Direct connection with ENSIAS 1A/2A/3A engineering students in Rabat through live events and Instagram (${INSTAGRAM_STATS.followers.toLocaleString("en-US")} followers, ${INSTAGRAM_STATS.posts} posts).`
        : "Direct connection with ENSIAS 1A/2A/3A engineering students in Rabat through live events and social media.",
    },
    {
      title_fr: "Co-branding Événements",
      title_en: "Event Naming & Activation",
      desc_fr:
        "Associez votre marque à un tournoi inter-écoles, au Match de la Semaine ou à des dotations sportives.",
      desc_en:
        "Co-brand inter-school tournaments, Match of the Week features, or equipment kits.",
    },
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      await submitSponsorInquiry({
        organization: org.trim(),
        contact_name: contact.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      setSent(true);
      setOrg("");
      setContact("");
      setEmail("");
      setMessage("");
    } catch {
      setError(
        pick(
          "Impossible d'envoyer le message pour le moment.",
          "Could not submit message right now."
        )
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow={pick("PARTENARIATS", "PARTNER WITH US")}
        title={pick("Devenir Sponsor", "Sponsor ESC")}
        subtitle={pick(
          "Soutenez un club actif, structuré et visible au cœur de l'ENSIAS Rabat depuis 2020.",
          "Back an active, organized, high-visibility student sports club at ENSIAS Rabat since 2020."
        )}
        stamp="SINCE 2020"
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 space-y-14">
        {/* Verified Numbers */}
        {realStats.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {realStats.map((st) => (
            <div key={st.id} className="border-2 border-[#262523] bg-[#151517] p-5">
              <div className="font-display text-4xl font-black italic text-[#AF0305]">
                {st.value_display}
              </div>
              <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#F3EFE6]">
                {pick(st.label_fr, st.label_en)}
              </div>
            </div>
          ))}
        </div>
        )}

        {/* What Sponsors Get + PDF Pack */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
              {pick("Ce que reçoivent nos partenaires", "What Sponsors Get")}
            </h2>
            <div className="space-y-4">
              {deliverables.map((item) => (
                <div key={item.title_en} className="border-l-4 border-[#AF0305] bg-[#151517] p-5">
                  <h3 className="font-display text-2xl font-black uppercase text-[#F3EFE6]">
                    {pick(item.title_fr, item.title_en)}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A8A298]">
                    {pick(item.desc_fr, item.desc_en)}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-[12px] border-2 border-[#E02722] bg-[#14181D] p-6 space-y-4">
              <div className="flex items-center gap-2 font-display text-xs font-extrabold tracking-[0.2em] uppercase text-[#E02722]">
                <TriangleBullet className="h-2.5 w-2.5" />
                <span>{pick("INTÉRESSÉ ?", "INTERESTED?")}</span>
              </div>
              <p className="text-sm leading-relaxed text-[#F4F0E8]/90">
                {pick(
                  "Si vous êtes intéressé par un partenariat avec ENSIAS Sports Club, contactez directement le club par email ou via notre page LinkedIn officielle.",
                  "If you are interested in partnering with ENSIAS Sports Club, please reach out to the club by email or through our official LinkedIn page."
                )}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={toMailtoHref(CLUB_LINKS.clubEmail)}
                  className="rounded-full bg-[#E02722] px-5 py-2.5 font-display text-xs font-black uppercase tracking-[0.14em] text-[#F4F0E8] transition-colors hover:bg-[#F4F0E8] hover:text-[#0C1013]"
                >
                  {CLUB_LINKS.clubEmail}
                </a>
                <a
                  href={CLUB_LINKS.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#F4F0E8]/40 px-5 py-2.5 font-display text-xs font-black uppercase tracking-[0.14em] text-[#F4F0E8] transition-colors hover:border-[#E02722] hover:bg-[#E02722]"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              className="border-2 border-[#262523] bg-[#151517] p-6 space-y-4"
            >
              <h2 className="font-display text-3xl font-black italic uppercase text-[#F3EFE6]">
                {pick("Prendre contact", "Partner Inquiry")}
              </h2>

              {sent && (
                <div className="border border-[#AF0305] bg-[#AF0305]/15 p-3 text-xs font-medium text-[#F3EFE6]">
                  {pick(
                    "Merci ! Votre message est enregistré dans le tableau de bord du bureau ESC.",
                    "Thank you! Your message has been logged in the ESC board inbox."
                  )}
                </div>
              )}

              {error && (
                <div className="border border-[#AF0305] p-3 text-xs text-[#AF0305]">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                  {pick("Entreprise / Organisation", "Organization")}
                </label>
                <input
                  required
                  value={org}
                  onChange={(e) => setOrg(e.target.value)}
                  className="mt-1.5 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                  {pick("Nom du contact", "Contact Name")}
                </label>
                <input
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="mt-1.5 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A8A298]">
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1.5 w-full border border-[#262523] bg-[#0B0B0C] px-3 py-2.5 text-sm text-[#F3EFE6]"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full bg-[#AF0305] px-5 py-3 font-display text-base font-black italic tracking-wider uppercase text-[#F3EFE6] hover:bg-[#D61F22] disabled:opacity-60"
              >
                {sending
                  ? pick("Envoi...", "Sending...")
                  : pick("Envoyer la proposition", "Send inquiry")}
              </button>
            </form>
          </div>
        </div>

        {/* Current Sponsors */}
        {sponsors.length > 0 && (
        <div>
          <h2 className="font-display text-2xl font-black uppercase text-[#F3EFE6]">
            {pick("Nos Partenaires", "Our Partners")}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {sponsors.map((sp) => (
              <div
                key={sp.id}
                className="flex items-center justify-between border border-[#262523] bg-[#0B0B0C] p-4"
              >
                <div>
                  <div className="font-display text-xl font-black uppercase text-[#F3EFE6]">
                    {sp.name}
                  </div>
                  <p className="mt-1 text-xs text-[#A8A298]">
                    {pick(sp.tagline_fr, sp.tagline_en)}
                  </p>
                </div>
                {sp.logo_url && (
                  <img src={sp.logo_url} alt={sp.name} className="h-10 w-auto object-contain" />
                )}
              </div>
            ))}
          </div>
        </div>
        )}
      </section>
    </div>
  );
}
