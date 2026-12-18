import type { Locale, SportKey } from "@/lib/types";

export const UI_COPY = {
  fr: {
    nav: {
      play: "Disciplines",
      week: "Cette semaine",
      results: "Résultats",
      teams: "Équipes",
      board: "Bureau",
      map: "Plan",
      more: "Plus",
      join: "Rejoindre ESC",
      hall: "Palmarès",
      kits: "Les Tenues",
      gallery: "Galerie",
      articles: "Articles",
      sponsors: "Sponsors",
      admin: "Admin",
    },
    hero: {
      stamp: "DEPUIS 2020 • ENSIAS",
      tagline:
        "Le club sportif étudiant de l'ENSIAS. Un message suffit pour jouer, du sérieux pour gagner.",
      ctaPrimary: "Rejoindre le club",
      ctaSecondary: "Cette semaine",
      courtNote: "Terrain extérieur actif tous les jours",
    },
    events: {
      eyebrow: "EN DIRECT & À VENIR",
      title: "Événements actuels",
      empty: "Aucun événement planifié pour le moment — passez sur le terrain extérieur !",
      seeWeek: "Programme de la semaine",
      live: "EN DIRECT",
      today: "AUJOURD'HUI",
      soon: "BIENTÔT",
    },
    motw: {
      eyebrow: "AFFICHE DE LA SEMAINE",
      countdownLabel: "COUP D'ENVOI DANS",
      recapBadge: "RÉSUMÉ DU MATCH",
      previewBadge: "AVANT-MATCH",
      potm: "JOUEUR(SE) DU MATCH",
      days: "J",
      hours: "H",
      mins: "M",
      secs: "S",
      liveNow: "EN COURS",
    },
    sports: {
      eyebrow: "8 DISCIPLINES",
      title: "Choisis ton terrain",
      subtitle:
        "Du terrain extérieur au foyer étudiant : viens pour l'ambiance, reste pour la gagne.",
      allLink: "Explorer les 8 sports",
    },
    numbers: {
      eyebrow: "CHIFFRES DU CLUB",
      title: "Preuve sur le terrain",
      verified: "DONNÉE VÉRIFIÉE",
      placeholderTag: "PLACEHOLDER",
    },
    collage: {
      eyebrow: "SUR LE CAMPUS",
      title: "Le terrain ne dort jamais",
      subtitle:
        "Quelqu'un joue presque toujours sur notre terrain extérieur. Voici l'énergie du club.",
      cta: "Voir la galerie complète",
    },
    teams: {
      eyebrow: "SÉLECTIONS ÉCOLE",
      title: "Équipes ENSIAS",
      subtitle:
        "Nos équipes féminines et masculines portent fièrement les couleurs de l'école face aux autres campus.",
      boys: "Équipes Garçons",
      girls: "Équipes Filles",
      captain: "Capitaine",
      cta: "Toutes les équipes",
    },
    board: {
      eyebrow: "CARTE COLLECTOR",
      title: "Le Bureau ESC",
      subtitle: "Cliquez ou touchez une carte pour la retourner et voir les stats.",
      flipHint: "Retourner",
      cta: "Voir tout le bureau",
      stats: {
        stamina: "Endurance",
        organization: "Orga",
        hype: "Ambiance",
        trashTalk: "Trash Talk",
      },
    },
    joinSteps: {
      eyebrow: "C'EST SIMPLE",
      title: "Rejoindre en 3 étapes",
      steps: [
        {
          num: "01",
          title: "Envoie un message",
          desc: "Instagram, WhatsApp ou le formulaire rapide — dis-nous ce que tu veux jouer.",
        },
        {
          num: "02",
          title: "Passe à une séance",
          desc: "Ramène tes baskets au terrain extérieur ou au foyer. Aucun test bloquant.",
        },
        {
          num: "03",
          title: "T'es dans le club",
          desc: "Joue pour le plaisir chaque semaine ou vise les sélections inter-écoles.",
        },
      ],
      cta: "Envoyer mon message",
    },
    sponsors: {
      eyebrow: "PARTENAIRES",
      title: "Ils soutiennent l'Aigle",
      cta: "Devenir partenaire",
    },
    footer: {
      location: "ENSIAS — Avenue Mohammed Ben Abdallah Regragui, Madinat Al Irfane, Rabat",
      instagram: "Instagram",
      takedown: "Retrait photo / Consentement",
      takedownBody:
        "Une photo vous concernant ne doit pas apparaître ici ? Écrivez-nous avec le lien ou la date de l'événement et nous la retirons immédiatement.",
      signoff: "ENSIAS T3ICH — L'Aigle veille sur le terrain.",
    },
  },
  en: {
    nav: {
      play: "Play",
      week: "This Week",
      results: "Results",
      teams: "Teams",
      board: "Board",
      map: "Map",
      more: "More",
      join: "Join ESC",
      hall: "Hall of Fame",
      kits: "Club Kits",
      gallery: "Gallery",
      articles: "Articles",
      sponsors: "Sponsors",
      admin: "Admin",
    },
    hero: {
      stamp: "SINCE 2020 • ENSIAS",
      tagline:
        "ENSIAS's student-run sports club. Send a message and you're in — warm energy, serious grit.",
      ctaPrimary: "Join the club",
      ctaSecondary: "This week",
      courtNote: "Someone is always on our outdoor court",
    },
    events: {
      eyebrow: "LIVE & UPCOMING",
      title: "Current Events",
      empty: "No scheduled events right now — come catch a game on the outdoor court!",
      seeWeek: "See what's on this week",
      live: "LIVE",
      today: "TODAY",
      soon: "SOON",
    },
    motw: {
      eyebrow: "MATCH OF THE WEEK",
      countdownLabel: "TIP-OFF IN",
      recapBadge: "POST-MATCH RECAP",
      previewBadge: "MATCH PREVIEW",
      potm: "PLAYER OF THE MATCH",
      days: "D",
      hours: "H",
      mins: "M",
      secs: "S",
      liveNow: "LIVE NOW",
    },
    sports: {
      eyebrow: "8 ACTIVITIES",
      title: "Pick your sport",
      subtitle:
        "From the outdoor concrete to the student hall: show up casually, train to win.",
      allLink: "Explore all 8 sports",
    },
    numbers: {
      eyebrow: "BY THE NUMBERS",
      title: "Alive on campus",
      verified: "VERIFIED FACT",
      placeholderTag: "PLACEHOLDER",
    },
    collage: {
      eyebrow: "CAMPUS ENERGY",
      title: "Always someone playing",
      subtitle:
        "Tournaments, pickup runs, and sidelines packed between classes at ENSIAS.",
      cta: "Open full gallery",
    },
    teams: {
      eyebrow: "SCHOOL SQUADS",
      title: "ENSIAS Teams",
      subtitle:
        "Our boys' and girls' school teams carry the Eagle crest against rival campuses.",
      boys: "Boys' Teams",
      girls: "Girls' Teams",
      captain: "Captain",
      cta: "See all school teams",
    },
    board: {
      eyebrow: "COLLECTIBLE CARDS",
      title: "Meet the Board",
      subtitle: "Click or tap any player card to flip for bio and stats.",
      flipHint: "Flip card",
      cta: "Full board roster",
      stats: {
        stamina: "Stamina",
        organization: "Organization",
        hype: "Hype",
        trashTalk: "Trash Talk",
      },
    },
    joinSteps: {
      eyebrow: "ZERO FRICTION",
      title: "Join in 3 steps",
      steps: [
        {
          num: "01",
          title: "Message us",
          desc: "DM on Instagram, WhatsApp, or use the quick form — tell us what you play.",
        },
        {
          num: "02",
          title: "Come to a session",
          desc: "Bring sneakers to the outdoor court or student lounge. Warm welcome guaranteed.",
        },
        {
          num: "03",
          title: "You're in",
          desc: "Play pickup every week or compete for a spot on the school teams.",
        },
      ],
      cta: "Send a message",
    },
    sponsors: {
      eyebrow: "PARTNERS",
      title: "Backing the Eagle",
      cta: "Partner with us",
    },
    footer: {
      location: "ENSIAS — Avenue Mohammed Ben Abdallah Regragui, Madinat Al Irfane, Rabat",
      instagram: "Instagram",
      takedown: "Photo Takedown / Consent",
      takedownBody:
        "Spot yourself in a photo you'd like removed? Send us the page link or event date and we'll take it down immediately.",
      signoff: "ENSIAS T3ICH — The Eagle owns the court.",
    },
  },
} as const;

export function getSportLabel(sport: SportKey | "all", locale: Locale): string {
  if (sport === "all") return locale === "fr" ? "Tous sports" : "All sports";
  const map: Record<SportKey, { fr: string; en: string }> = {
    volleyball: { fr: "Volleyball", en: "Volleyball" },
    football: { fr: "Football", en: "Football" },
    basketball: { fr: "Basketball", en: "Basketball" },
    "ping-pong": { fr: "Ping-Pong", en: "Ping-Pong" },
    badminton: { fr: "Badminton", en: "Badminton" },
    esports: { fr: "Esports", en: "Esports" },
    billiards: { fr: "Billard", en: "Billiards" },
    chess: { fr: "Échecs", en: "Chess" },
  };
  return map[sport][locale];
}
