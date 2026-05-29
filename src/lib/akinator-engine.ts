export const NUTRIENTS = [
  "Iron",
  "Vit D",
  "Vit B12",
  "Calcium",
  "Zinc",
  "Magnesium",
  "Iodine",
] as const;

export const SYMPTOMS = [
  "fatigue",
  "bone_pain",
  "irregular_periods",
  "tingling_hands_feet",
  "pale_skin",
  "muscle_cramps",
  "frequent_infections",
  "dry_skin",
  "brain_fog",
  "weight_gain",
  "mood_swings",
  "poor_sleep",
  "cold_hands_feet",
  "mouth_ulcers",
  "bloating",
  "brittle_nails",
  "leg_cramps",
] as const;

export type SymptomKey = (typeof SYMPTOMS)[number];

/** W[symptom_index][nutrient_index] — columns: Iron, Vit D, Vit B12, Calcium, Zinc, Magnesium, Iodine */
export const W: number[][] = [
  [0.85, 0.63, 0.78, 0.28, 0.38, 0.6, 0.65],
  [0.1, 0.89, 0.15, 0.81, 0.13, 0.37, 0.08],
  [0.6, 0.5, 0.2, 0.15, 0.33, 0.48, 0.78],
  [0.15, 0.15, 0.92, 0.38, 0.1, 0.48, 0.1],
  [0.91, 0.12, 0.68, 0.07, 0.13, 0.07, 0.15],
  [0.15, 0.53, 0.18, 0.85, 0.23, 0.88, 0.1],
  [0.38, 0.67, 0.42, 0.12, 0.83, 0.2, 0.2],
  [0.22, 0.55, 0.18, 0.12, 0.65, 0.23, 0.77],
  [0.65, 0.58, 0.83, 0.15, 0.42, 0.55, 0.67],
  [0.12, 0.38, 0.13, 0.15, 0.15, 0.18, 0.88],
  [0.53, 0.63, 0.65, 0.23, 0.37, 0.67, 0.55],
  [0.32, 0.55, 0.3, 0.32, 0.18, 0.82, 0.32],
  [0.84, 0.15, 0.53, 0.1, 0.13, 0.17, 0.78],
  [0.47, 0.15, 0.8, 0.12, 0.6, 0.15, 0.08],
  [0.17, 0.17, 0.52, 0.13, 0.28, 0.58, 0.37],
  [0.82, 0.2, 0.33, 0.4, 0.68, 0.27, 0.18],
  [0.18, 0.45, 0.22, 0.82, 0.22, 0.87, 0.1],
];

export const SYMPTOM_LABELS: Record<SymptomKey, string> = {
  fatigue: "Do you feel tired or fatigued even after rest?",
  bone_pain: "Do you have bone or joint pain?",
  irregular_periods: "Do you have irregular or painful periods?",
  tingling_hands_feet: "Do you feel tingling or numbness in your hands or feet?",
  pale_skin: "Do you have pale skin or pale inner eyelids?",
  muscle_cramps: "Do you get frequent muscle cramps or spasms?",
  frequent_infections: "Do you get sick or have infections frequently?",
  dry_skin: "Do you have dry, flaky skin or hair loss?",
  brain_fog: "Do you have brain fog or poor concentration?",
  weight_gain: "Do you have unexplained weight gain?",
  mood_swings: "Do you have mood swings or irritability?",
  poor_sleep: "Do you have poor sleep or insomnia?",
  cold_hands_feet: "Do you have cold hands and feet?",
  mouth_ulcers: "Do you get mouth ulcers or cracked lips?",
  bloating: "Do you have frequent bloating or digestive issues?",
  brittle_nails: "Do you have brittle nails or spoon-shaped nails?",
  leg_cramps: "Do you get leg cramps at night?",
};

export const MAX_QUESTIONS = 8;
export const MIN_QUESTIONS = 3;
export const STOP_THRESHOLD = 0.9;

export function getInformationGain(scores: number[], askedSet: Set<number>): number[] {
  return SYMPTOMS.map((_, i) => {
    if (askedSet.has(i)) return -1;
    return NUTRIENTS.reduce((sum, _, j) => sum + scores[j] * Math.abs(2 * W[i][j] - 1), 0);
  });
}

export function getBestSymptomIndex(scores: number[], askedSet: Set<number>): number {
  const gains = getInformationGain(scores, askedSet);
  return gains.indexOf(Math.max(...gains));
}

export function bayesUpdate(scores: number[], symptomIdx: number, answerYes: boolean): number[] {
  const weights = W[symptomIdx];
  const oldTotal = scores.reduce((a, b) => a + b, 0);

  const updated = scores.map((score, j) =>
    answerYes ? score * weights[j] : score * (1 - weights[j]),
  );

  const newTotal = updated.reduce((a, b) => a + b, 0);
  if (newTotal === 0) return scores;

  const scale = oldTotal / newTotal;
  return updated.map((v) => Math.min(1.0, Math.max(0.01, v * scale)));
}

export function getRiskLabel(score: number): "High Risk" | "Moderate Risk" | "Low Risk" {
  if (score >= 0.75) return "High Risk";
  if (score >= 0.5) return "Moderate Risk";
  return "Low Risk";
}

export function capBaselineScores(xgboostScores: number[]): number[] {
  return xgboostScores.map((s) => Math.min(s, 0.75));
}

export function shouldStopQuestioning(questionCount: number, scores: number[]): boolean {
  return (
    questionCount >= MAX_QUESTIONS ||
    (questionCount >= MIN_QUESTIONS && Math.max(...scores) >= STOP_THRESHOLD)
  );
}

export type NutrientResult = {
  name: string;
  score: number;
  risk: ReturnType<typeof getRiskLabel>;
};

export function rankNutrientResults(scores: number[]): NutrientResult[] {
  return NUTRIENTS.map((name, i) => ({
    name,
    score: scores[i],
    risk: getRiskLabel(scores[i]),
  })).sort((a, b) => b.score - a.score);
}
