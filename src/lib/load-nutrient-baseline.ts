import { healthScoresToBaseline } from "@/lib/baseline-scores";
import { fetchNutrientBaseline, isNutrientApiConfigured } from "@/lib/nutrient-api";
import { scoresArrayToRecord } from "@/lib/nutrient-scores";
import type { Profile } from "@/store/profile";
import type { NutrientKey } from "@/lib/data";
import type { RiskSource } from "@/lib/nutrient-scores";

export type BaselineLoadResult = {
  risk: Record<NutrientKey, number>;
  source: Exclude<RiskSource, null>;
  fromApi: boolean;
};

export async function loadNutrientBaseline(
  profile: Profile,
  fallbackHealth: Record<NutrientKey, number>,
): Promise<BaselineLoadResult> {
  if (isNutrientApiConfigured()) {
    const { scores } = await fetchNutrientBaseline(profile);
    return {
      risk: scoresArrayToRecord(scores),
      source: "baseline",
      fromApi: true,
    };
  }
  return {
    risk: scoresArrayToRecord(healthScoresToBaseline(fallbackHealth)),
    source: "baseline",
    fromApi: false,
  };
}
