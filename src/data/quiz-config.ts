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
    prompt_fr: "Tu préfères jouer...",
    prompt_en: "How do you prefer to play?",
    options: [
      {
        id: "team",
        label_fr: "En équipe, avec une vraie dynamique collective",
        label_en: "In a team, thriving on group chemistry",
        weights: { volleyball: 3, football: 3, basketball: 3, esports: 2 },
      },
      {
        id: "duo",
        label_fr: "En 1v1 ou en duo rapide",
        label_en: "1v1 or fast-paced doubles",
        weights: { "ping-pong": 3, badminton: 3, billiards: 2, chess: 2 },
      },
      {
        id: "either",
        label_fr: "Peu importe tant que l'ambiance est bonne",
        label_en: "Either works as long as the vibe is right",
        weights: { volleyball: 1, basketball: 1, "ping-pong": 1, badminton: 1, billiards: 1 },
      },
    ],
  },
  {
    id: "intensity",
    prompt_fr: "Quel niveau d'intensité physique ?",
    prompt_en: "What physical intensity are you after?",
    options: [
      {
        id: "high",
        label_fr: "Élevé — je veux courir et transpirer",
        label_en: "High — I want to sprint and sweat",
        weights: { football: 3, basketball: 3, volleyball: 2, badminton: 2 },
      },
      {
        id: "medium",
        label_fr: "Modéré — réflexes et déplacements courts",
        label_en: "Medium — sharp reflexes and quick steps",
        weights: { "ping-pong": 3, badminton: 3, volleyball: 2 },
      },
      {
        id: "calm",
        label_fr: "Calme — précision, stratégie et mental",
        label_en: "Calm — precision, strategy, and focus",
        weights: { chess: 3, billiards: 3, esports: 3 },
      },
    ],
  },
  {
    id: "setting",
    prompt_fr: "Où te sens-tu le mieux ?",
    prompt_en: "Where do you feel most at home?",
    options: [
      {
        id: "outdoor",
        label_fr: "Dehors sur le terrain extérieur",
        label_en: "Outside on the open campus court",
        weights: { volleyball: 3, football: 3, basketball: 3, badminton: 2 },
      },
      {
        id: "indoor",
        label_fr: "À l'intérieur au Foyer",
        label_en: "Indoors inside the student lounge (Foyer)",
        weights: { "ping-pong": 3, billiards: 3, chess: 3, esports: 3 },
      },
    ],
  },
  {
    id: "mindset",
    prompt_fr: "Ton objectif cette saison ?",
    prompt_en: "What is your mindset this season?",
    options: [
      {
        id: "compete",
        label_fr: "Compétition & tournois inter-écoles",
        label_en: "Competition & inter-school tournaments",
        weights: { football: 2, basketball: 2, volleyball: 2, esports: 2, chess: 2, badminton: 2, "ping-pong": 1 },
      },
      {
        id: "casual",
        label_fr: "Décompresser entre les cours et rencontrer des gens",
        label_en: "Unwind between classes and meet people",
        weights: { billiards: 3, "ping-pong": 2, volleyball: 2, basketball: 2, badminton: 2 },
      },
    ],
  },
  {
    id: "time",
    prompt_fr: "Combien de temps libre as-tu ?",
    prompt_en: "How much free time do you usually have?",
    options: [
      {
        id: "short",
        label_fr: "30 minutes entre deux cours",
        label_en: "30 minutes between classes",
        weights: { "ping-pong": 3, billiards: 3, chess: 3, badminton: 1 },
      },
      {
        id: "session",
        label_fr: "1h30 à 2h en fin de journée",
        label_en: "1.5 to 2 hours after classes",
        weights: { football: 3, basketball: 3, volleyball: 3, esports: 2 },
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
