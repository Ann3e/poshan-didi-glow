import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { NutrientKey } from "@/lib/data";
import {
  riskRecordToDisplayHealth,
  scoresArrayToRecord,
  type RiskSource,
} from "@/lib/nutrient-scores";

export type Profile = {
  name: string;
  age: number;
  height: number;
  weight: number;
  diet: "non-veg" | "veg" | "";
  state: string;
  district: string;
  area: "urban" | "rural" | "";
  goals: string[];
  onboarded: boolean;
  startDate: string;
};

type Logs = {
  water: number;
  waterStreak: number;
  lastWaterDate: string;
  nutrients: Record<NutrientKey, number>; // display health 0–100 (synced from model risk)
  loggedFoods: string[];
  badges: string[];
};

type Nutrition = {
  risk: Record<NutrientKey, number> | null; // deficiency 0–1 from XGBoost / Akinator
  source: RiskSource;
  updatedAt: string | null;
};

type State = {
  profile: Profile;
  logs: Logs;
  nutrition: Nutrition;
  setProfile: (p: Partial<Profile>) => void;
  completeOnboarding: () => void;
  setNutrientRisk: (scores: number[], source: Exclude<RiskSource, null>) => void;
  clearNutrientRisk: () => void;
  addWater: () => void;
  logFood: (food: string, nutrient: NutrientKey, boost?: number) => void;
  unlockBadge: (key: string) => void;
  reset: () => void;
};

const today = () => new Date().toISOString().slice(0, 10);

const defaultProfile: Profile = {
  name: "",
  age: 25,
  height: 160,
  weight: 55,
  diet: "",
  state: "",
  district: "",
  area: "",
  goals: [],
  onboarded: false,
  startDate: today(),
};

const defaultLogs: Logs = {
  water: 0,
  waterStreak: 0,
  lastWaterDate: "",
  nutrients: { iron: 35, vitD: 22, b12: 60, zinc: 48, calcium: 55, magnesium: 70, iodine: 65 },
  loggedFoods: [],
  badges: [],
};

const defaultNutrition: Nutrition = {
  risk: null,
  source: null,
  updatedAt: null,
};

export const useProfile = create<State>()(
  persist(
    (set, get) => ({
      profile: defaultProfile,
      logs: defaultLogs,
      nutrition: defaultNutrition,
      setProfile: (p) => set({ profile: { ...get().profile, ...p } }),
      completeOnboarding: () =>
        set({ profile: { ...get().profile, onboarded: true, startDate: today() } }),
      setNutrientRisk: (scores, source) => {
        const risk = scoresArrayToRecord(scores);
        const display = riskRecordToDisplayHealth(risk);
        set({
          nutrition: { risk, source, updatedAt: new Date().toISOString() },
          logs: { ...get().logs, nutrients: display },
        });
      },
      clearNutrientRisk: () => set({ nutrition: defaultNutrition }),
      addWater: () => {
        const { logs } = get();
        const t = today();
        const isNewDay = logs.lastWaterDate !== t;
        const next = {
          ...logs,
          water: isNewDay ? 1 : Math.min(logs.water + 1, 12),
          lastWaterDate: t,
          waterStreak: isNewDay ? logs.waterStreak + 1 : logs.waterStreak,
          badges: logs.water + 1 >= 8 && !logs.badges.includes("water") ? [...logs.badges, "water"] : logs.badges,
        };
        set({ logs: next });
      },
      logFood: (food, nutrient, boost = 12) => {
        const { logs } = get();
        const next = {
          ...logs,
          loggedFoods: [food, ...logs.loggedFoods].slice(0, 20),
          nutrients: { ...logs.nutrients, [nutrient]: Math.min(100, logs.nutrients[nutrient] + boost) },
        };
        set({ logs: next });
      },
      unlockBadge: (key) => {
        const { logs } = get();
        if (!logs.badges.includes(key)) set({ logs: { ...logs, badges: [...logs.badges, key] } });
      },
      reset: () =>
        set({ profile: defaultProfile, logs: defaultLogs, nutrition: defaultNutrition }),
    }),
    { name: "poshan-store" },
  ),
);
