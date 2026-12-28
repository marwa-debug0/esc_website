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
      hall: "Musée / Hall of Fame",
      kits: "Les Tenues",
      gallery: "Galerie",
      articles: "Articles",
      sponsors: "Sponsors",
      quiz: "Quiz sport",
      vote: "Vote du mois",
      live: "Live",
      wrapped: "Wrapped",
      admin: "Admin",
    },
    photoAlts: {
      hero: "Vue des terrains extérieurs de l'ENSIAS à Rabat",
      footballCourt:
        "Cinq étudiants jouant au football sur le terrain extérieur de l'ENSIAS devant le mur blanc peint avec l'aigle rouge « ICI C'EST ENSIAS »",
      courtsAerial:
        "Vue d'ensemble des terrains extérieurs de volleyball, basketball et football de l'ENSIAS à côté de la résidence",
      basketballLayup:
        "Quatre étudiants disputant un rebond sous le panier de basketball extérieur au coucher du soleil",
      basketballRebound:
        "Trois étudiants regardant le ballon passer dans le filet lors d'un match de basketball en fin de journée",
      basketballShots:
        "Deux ballons de basketball en l'air pendant que des étudiants tirent sous un ciel bleu à l'ENSIAS",
    },
    whenToPlay: {
      eyebrow: "CRÉNEAUX DE LA SEMAINE",
      title: "Quand jouer ?",
      seeFull: "Voir tout le planning",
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
      quizCta: "Quel sport te va ?",
      exploreLinks: {
        label: "Découvrir plus :",
        teams: "Équipes de l'école",
        board: "Le Bureau",
        sponsors: "Partenaires & Sponsors",
      },
    },
    joinFaq: {
      eyebrow: "QUESTIONS FRÉQUENTES",
      title: "Avant ta première séance",
      items: [
        {
          q: "Qu'est-ce qu'il faut apporter ?",
          a: "Des baskets adaptées, une tenue de sport et une bouteille d'eau. Le matériel de base (ballons, raquettes selon la séance) est géré par le club.",
        },
        {
          q: "Combien coûte l'adhésion ?",
          a: "TODO — À confirmer par le bureau ESC (montant exact de la cotisation annuelle ou gratuité).",
        },
        {
          q: "Faut-il déjà un bon niveau ?",
          a: "Non, tous les niveaux sont les bienvenus : débutants, joueurs loisir et compétiteurs souhaitant intégrer les équipes de l'école.",
        },
        {
          q: "Faut-il un certificat médical ou une assurance ?",
          a: "TODO — À confirmer par l'administration / le bureau ESC (exigences exactes de certificat médical et d'assurance étudiante).",
        },
      ],
    },
    sponsors: {
      eyebrow: "PARTENAIRES",
      title: "Ils soutiennent l'Aigle",
      cta: "Devenir partenaire",
    },
    footer: {
      location: "ENSIAS — Avenue Mohammed Ben Abdallah Regragui, Madinat Al Irfane, Rabat",
      directions:
        "Situés sur le campus de l'ENSIAS, Avenue Mohammed Ben Abdallah Regragui, Madinat Al Irfane, Rabat : terrains extérieurs derrière le bloc principal et activités indoor au Foyer.",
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
      hall: "Museum / Hall of Fame",
      kits: "Club Kits",
      gallery: "Gallery",
      articles: "Articles",
      sponsors: "Sponsors",
      quiz: "Sport Quiz",
      vote: "Player Vote",
      live: "Live",
      wrapped: "Wrapped",
      admin: "Admin",
    },
    photoAlts: {
      hero: "ENSIAS outdoor sports courts in Rabat",
      footballCourt:
        "Five students playing football on the ENSIAS outdoor court in front of the white wall with red ICI C'EST ENSIAS eagle murals",
      courtsAerial:
        "Overview of the ENSIAS outdoor volleyball, basketball, and football courts beside the campus residence building",
      basketballLayup:
        "Four students contesting a rebound at the outdoor basketball hoop at sunset",
      basketballRebound:
        "Three students looking up at the basketball hoop as the ball drops through the net during an evening game",
      basketballShots:
        "Two basketballs in mid-air as students take jump shots on the outdoor ENSIAS court under a clear blue sky",
    },
    whenToPlay: {
      eyebrow: "WEEKLY SCHEDULE",
      title: "When to play?",
      seeFull: "Full schedule",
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
      quizCta: "Which sport suits you?",
      exploreLinks: {
        label: "Explore more:",
        teams: "School Teams",
        board: "Meet the Board",
        sponsors: "Sponsors & Partners",
      },
    },
    joinFaq: {
      eyebrow: "FAQ",
      title: "Before your first session",
      items: [
        {
          q: "What should I bring?",
          a: "Sneakers, sportswear, and water. Basic club equipment (balls, paddles depending on the session) is handled by ESC.",
        },
        {
          q: "How much does it cost?",
          a: "TODO — To be confirmed by the ESC board (exact annual membership fee or whether sessions are free).",
        },
        {
          q: "Is any level welcome?",
          a: "Yes, every level is welcome — beginners, casual pickup players, and students aiming for the competitive school teams.",
        },
        {
          q: "Do I need a medical certificate or insurance?",
          a: "TODO — To be confirmed by ENSIAS / the ESC board (exact medical certificate and student insurance requirements).",
        },
      ],
    },
    sponsors: {
      eyebrow: "PARTNERS",
      title: "Backing the Eagle",
      cta: "Partner with us",
    },
    footer: {
      location: "ENSIAS — Avenue Mohammed Ben Abdallah Regragui, Madinat Al Irfane, Rabat",
      directions:
        "Located on the ENSIAS campus, Avenue Mohammed Ben Abdallah Regragui, Madinat Al Irfane, Rabat: outdoor courts behind the main block and indoor games inside the student lounge (Foyer).",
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
