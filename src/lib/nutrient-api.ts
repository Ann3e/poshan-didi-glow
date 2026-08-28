import type { Profile } from "@/store/profile";

const API_URL = import.meta.env.VITE_NUTRIENT_API_URL as string | undefined;

export type BaselinePredictResult = {
  scores: number[];
  nutrients: string[];
};

export function isNutrientApiConfigured(): boolean {
  return Boolean(API_URL?.trim());
}

export async function registerUser(profile: Profile): Promise<void> {
  const base = API_URL?.replace(/\/$/, "");
  if (!base) throw new Error("VITE_NUTRIENT_API_URL is not set");

  const res = await fetch(`${base}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as { detail?: string } | null;
    throw new Error(typeof err?.detail === "string" ? err.detail : `API error ${res.status}`);
  }
}

export async function fetchNutrientBaseline(profile: Profile): Promise<BaselinePredictResult> {
  const base = API_URL?.replace(/\/$/, "");
  if (!base) {
    throw new Error("VITE_NUTRIENT_API_URL is not set");
  }

  if (!profile.state || !profile.district || !profile.diet) {
    throw new Error("Complete onboarding (state, district, diet) before using Akinator.");
  }

  if (profile.diet !== "veg" && profile.diet !== "non-veg") {
    throw new Error("Diet must be vegetarian or non-vegetarian.");
  }

  if (!profile.area) {
    throw new Error("Select urban or rural in onboarding.");
  }

  const res = await fetch(`${base}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      state: profile.state,
      district: profile.district,
      diet: profile.diet,
      age: profile.age,
      height_cm: profile.height,
      weight_kg: profile.weight,
      urban: profile.area === "urban",
    }),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as { detail?: string } | null;
    const msg = typeof err?.detail === "string" ? err.detail : `API error ${res.status}`;
    throw new Error(msg);
  }

  return res.json() as Promise<BaselinePredictResult>;
}
