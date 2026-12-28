import type { SportKey } from "@/lib/types";

export interface QuizOption {
  id: string;
  label_fr: string;
  label_en: string;
  /** Weight added to each sport when this option is picked. Easy to tweak! */
  weights: Partial<Record<SportKey, number>>;
}

export interface QuizQuestion {
  id: string;
  prompt_fr: string;
  prompt_en: string;
  options: QuizOption[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "teamwork",
    prompt_fr: "Quel rôle préfères-tu dans le jeu ?",
    prompt_en: "Which role fits you best during a game?",
    options: [
      {
        id: "team",
        label_fr: "Faire partie d'un collectif soudé où la communication décide tout",
        label_en: "Part of a tight unit where communication wins games",
        weights: { volleyball: 3, football: 3, basketball: 3, esports: 2 },
      },
      {
        id: "duo",
        label_fr: "Affronter directement un adversaire en 1v1 ou en double",
        label_en: "Going head-to-head in 1v1 or doubles",
        weights: { "ping-pong": 3, badminton: 3, billiards: 2, chess: 2 },
      },
      {
        id: "either",
        label_fr: "Je m'adapte selon l'équipe et le niveau du jour",
        label_en: "I adapt depending on the squad and the matchup",
        weights: { volleyball: 1, basketball: 1, "ping-pong": 1, badminton: 1, billiards: 1 },
      },
    ],
  },
  {
    id: "intensity",
    prompt_fr: "Quel effort physique recherches-tu à l'entraînement ?",
    prompt_en: "What kind of physical demand are you looking for?",
    options: [
      {
        id: "high",
        label_fr: "Endurance, sprints répétés et duel physique",
        label_en: "Endurance, repeated sprints, and physical intensity",
        weights: { football: 3, basketball: 3, volleyball: 2, badminton: 2 },
      },
      {
        id: "medium",
        label_fr: "Appuis explosifs, coordination et temps de réaction court",
        label_en: "Explosive footwork, coordination, and fast reaction speed",
        weights: { "ping-pong": 3, badminton: 3, volleyball: 2 },
      },
      {
        id: "calm",
        label_fr: "Maîtrise du geste, sang-froid et concentration prolongée",
        label_en: "Controlled execution, composure, and sustained focus",
        weights: { chess: 3, billiards: 3, esports: 3 },
      },
    ],
  },
  {
    id: "setting",
    prompt_fr: "Quel environnement d'entraînement te motive le plus ?",
    prompt_en: "Which training environment keeps you motivated?",
    options: [
      {
        id: "outdoor",
        label_fr: "En extérieur sur les terrains du campus",
        label_en: "Outdoors on the campus courts",
        weights: { volleyball: 3, football: 3, basketball: 3, badminton: 2 },
      },
      {
        id: "indoor",
        label_fr: "En intérieur au Foyer, concentré sur la technique",
        label_en: "Indoors at the Foyer, focused on precision and tactics",
        weights: { "ping-pong": 3, billiards: 3, chess: 3, esports: 3 },
      },
    ],
  },
  {
    id: "schedule",
    prompt_fr: "Quand es-tu disponible pour jouer régulièrement ?",
    prompt_en: "When are you available to play consistently?",
    options: [
      {
        id: "after-class",
        label_fr: "En fin de journée après les cours",
        label_en: "After classes in the late afternoon or evening",
        weights: { football: 3, basketball: 3, volleyball: 3, "ping-pong": 2, badminton: 2 },
      },
      {
        id: "weekends",
        label_fr: "Principalement le week-end",
        label_en: "Mainly on weekends",
        weights: { esports: 3, chess: 2, billiards: 2, football: 2, basketball: 2 },
      },
    ],
  },
  {
    id: "mindset",
    prompt_fr: "Quel est ton objectif prioritaire cette saison ?",
    prompt_en: "What is your main goal this season?",
    options: [
      {
        id: "compete",
        label_fr: "Intégrer l'équipe école et jouer les compétitions inter-écoles",
        label_en: "Make the school team and compete in inter-school tournaments",
        weights: { football: 3, basketball: 3, volleyball: 3, badminton: 2, esports: 2, chess: 2, "ping-pong": 2 },
      },
      {
        id: "progress",
        label_fr: "Progresser régulièrement sans la pression des résultats officiels",
        label_en: "Improve steadily without the pressure of official standings",
        weights: { billiards: 3, "ping-pong": 2, badminton: 2, volleyball: 2, chess: 2 },
      },
    ],
  },
  {
    id: "decision",
    prompt_fr: "Comment prends-tu les meilleures décisions sous pression ?",
    prompt_en: "How do you make your best decisions under pressure?",
    options: [
      {
        id: "instinct",
        label_fr: "À l'instinct, en lisant l'action en une fraction de seconde",
        label_en: "By instinct, reading the play in a split second",
        weights: { "ping-pong": 3, badminton: 3, volleyball: 2, basketball: 2 },
      },
      {
        id: "tactical",
        label_fr: "En anticipant plusieurs coups et en exploitant le placement",
        label_en: "By thinking several steps ahead and reading positioning",
        weights: { chess: 3, billiards: 3, esports: 3, football: 2 },
      },
    ],
  },
  {
    id: "strength",
    prompt_fr: "Quelle qualité naturelle te représente le mieux ?",
    prompt_en: "Which natural strength describes you best?",
    options: [
      {
        id: "athletic",
        label_fr: "Détente, vitesse ou puissance athlétique",
        label_en: "Vertical leap, speed, or athletic power",
        weights: { volleyball: 3, basketball: 3, football: 3 },
      },
      {
        id: "agility",
        label_fr: "Agilité, rapidité d'exécution et jeu de jambes",
        label_en: "Agility, hand speed, and sharp footwork",
        weights: { badminton: 3, "ping-pong": 3 },
      },
      {
        id: "precision",
        label_fr: "Précision géométrique, patience et lecture du jeu",
        label_en: "Geometric precision, patience, and tactical reading",
        weights: { billiards: 3, chess: 3, esports: 3 },
      },
    ],
  },
  {
    id: "pressure",
    prompt_fr: "À 1 point de la défaite, qu'est-ce qui te motive ?",
    prompt_en: "When one point decides the match, what drives you?",
    options: [
      {
        id: "crowd",
        label_fr: "L'énergie de l'équipe et la remontée collective",
        label_en: "Team energy and pulling off a comeback together",
        weights: { volleyball: 3, football: 3, basketball: 3, esports: 2 },
      },
      {
        id: "solo",
        label_fr: "Garder le silence et réussir l'exécution parfaite seul",
        label_en: "Staying quiet and executing the winning play on my own",
        weights: { chess: 3, billiards: 3, "ping-pong": 2, badminton: 2 },
      },
    ],
  },
];

export const QUIZ_SPORT_PITCH: Record<SportKey, { fr: string; en: string }> = {
  volleyball: {
    fr: "Rotations rapides, ambiance soudée et énergie constante sur le terrain extérieur.",
    en: "Fast rotations, tight teamwork, and non-stop energy on the outdoor court.",
  },
  football: {
    fr: "Intensité, pressing collectif et grands classiques inter-promos et inter-écoles.",
    en: "High intensity, team pressing, and classic campus & inter-school matches.",
  },
  basketball: {
    fr: "3x3 rythmé après les cours et entraînements structurés pour progresser vite.",
    en: "Fast 3x3 runs after class and structured sessions to level up fast.",
  },
  "ping-pong": {
    fr: "Échanges nerveux et tournois express au Foyer dès que tu as 20 minutes.",
    en: "Sharp rallies and quick brackets at the Foyer whenever you have 20 minutes.",
  },
  badminton: {
    fr: "Explosivité, réflexes et matchs simples ou doubles accessibles à tous.",
    en: "Explosive footwork, quick reflexes, and welcoming singles or doubles play.",
  },
  esports: {
    fr: "Stratégie d'équipe, tournois campus et compétitions universitaires en ligne.",
    en: "Team strategy, campus brackets, and inter-university online competition.",
  },
  billiards: {
    fr: "Calme, angle parfait et ambiance détendue autour des tables du Foyer.",
    en: "Calm precision, clean angles, and relaxed evenings around the Foyer tables.",
  },
  chess: {
    fr: "Blitz, rapide et analyse d'après-partie pour les esprits tactiques.",
    en: "Blitz, rapid clocks, and post-game breakdowns for tactical minds.",
  },
};

export function scoreQuizAnswers(answers: Record<string, string>): {
  top: SportKey;
  second: SportKey;
} {
  const scores: Record<SportKey, number> = {
    volleyball: 0,
    football: 0,
    basketball: 0,
    "ping-pong": 0,
    badminton: 0,
    esports: 0,
    billiards: 0,
    chess: 0,
  };

  for (const question of QUIZ_QUESTIONS) {
    const pickedId = answers[question.id];
    const option = question.options.find((o) => o.id === pickedId);
    if (!option) continue;
    for (const [sport, weight] of Object.entries(option.weights) as [SportKey, number][]) {
      scores[sport] += weight;
    }
  }

  const ranked = (Object.entries(scores) as [SportKey, number][]).sort((a, b) => b[1] - a[1]);
  return {
    top: ranked[0]?.[0] ?? "volleyball",
    second: ranked[1]?.[0] ?? "basketball",
  };
}
