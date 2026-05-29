import { getRiskLabel } from "@/lib/akinator-engine";
import type { NutrientKey } from "@/lib/data";

/** Same order as API / akinator-engine NUTRIENTS */
export const SCORE_NUTRIENT_KEYS: NutrientKey[] = [
  "iron",
  "vitD",
  "b12",
  "calcium",
  "zinc",
  "magnesium",
  "iodine",
];

export type RiskSource = "baseline" | "akinator" | null;

export function scoresArrayToRecord(scores: number[]): Record<NutrientKey, number> {
  const out = {} as Record<NutrientKey, number>;
  SCORE_NUTRIENT_KEYS.forEach((key, i) => {
    out[key] = scores[i] ?? 0;
  });
  return out;
}

export function recordToScoresArray(risk: Record<NutrientKey, number>): number[] {
  return SCORE_NUTRIENT_KEYS.map((key) => risk[key]);
}

/** Rangoli uses 0–100 where higher = healthier */
export function riskToDisplayHealth(risk: number): number {
  return Math.round(Math.max(0, Math.min(100, (1 - risk) * 100)));
}

export function riskRecordToDisplayHealth(
  risk: Record<NutrientKey, number>,
): Record<NutrientKey, number> {
  const out = {} as Record<NutrientKey, number>;
  for (const key of SCORE_NUTRIENT_KEYS) {
    out[key] = riskToDisplayHealth(risk[key]);
  }
  return out;
}

export function topRiskNutrientKey(risk: Record<NutrientKey, number>): NutrientKey {
  return SCORE_NUTRIENT_KEYS.reduce((a, b) => (risk[a] >= risk[b] ? a : b));
}

export function formatRiskPercent(risk: number): string {
  return `${Math.round(risk * 100)}%`;
}

export function riskLabelFor(score: number): ReturnType<typeof getRiskLabel> {
  return getRiskLabel(score);
}
