import type { NutrientKey } from "@/lib/data";

/** Same order as akinator-engine NUTRIENTS: Iron, Vit D, Vit B12, Calcium, Zinc, Magnesium, Iodine */
const NUTRIENT_KEYS: NutrientKey[] = [
  "iron",
  "vitD",
  "b12",
  "calcium",
  "zinc",
  "magnesium",
  "iodine",
];

/**
 * Converts 0–100 health scores (higher = healthier) into 0–1 deficiency scores
 * for the Akinator engine when VITE_NUTRIENT_API_URL is unset or API fails.
 */
export function healthScoresToBaseline(healthScores: Record<NutrientKey, number>): number[] {
  return NUTRIENT_KEYS.map((key) => Math.min(1, Math.max(0, (100 - healthScores[key]) / 100)));
}
