import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { NutrientKey } from "@/lib/data";

export type Profile = {
  name: string;
  age: number;
  height: number;
  weight: number;
  diet: "non-veg" | "veg" | "vegan" | "egg" | "";
  state: string;
  district: string;
  area: "urban" | "rural" | "";
  goals: string[];
  onboarded: boolean;
  startDate: string;
};

type Logs = {
  water: number; // glasses today
  waterStreak: number;
  lastWaterDate: string;
  nutrients: Record<NutrientKey, number>; // 0-100 score
  loggedFoods: string[];
  badges: string[];
};

type State = {
  profile: Profile;
  logs: Logs;
  setProfile: (p: Partial<Profile>) => void;
  completeOnboarding: () => void;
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

export const useProfile = create<State>()(
  persist(
    (set, get) => ({
      profile: defaultProfile,
      logs: defaultLogs,
      setProfile: (p) => set({ profile: { ...get().profile, ...p } }),
      completeOnboarding: () => set({ profile: { ...get().profile, onboarded: true, startDate: today() } }),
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
      reset: () => set({ profile: defaultProfile, logs: defaultLogs }),
    }),
    { name: "poshan-store" }
  )
);
