import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { useProfile } from "@/store/profile";
import { NutrientRangoli } from "@/components/NutrientRangoli";
import { WaterMatka } from "@/components/WaterMatka";
import { NUTRIENTS, type NutrientKey, TIPS, BADGES } from "@/lib/data";
import ragi from "@/assets/food-ragi.jpg";
import palak from "@/assets/food-palak.jpg";
import til from "@/assets/food-til.jpg";
import dal from "@/assets/food-dal.jpg";

export const Route = createFileRoute("/dashboard")({ component: Dashboard });

const FOODS = [
  { name: "Ragi Ladoo", img: ragi, nutrient: "calcium" as NutrientKey, region: "Karnataka", tag: "Calcium booster" },
  { name: "Palak Paneer", img: palak, nutrient: "iron" as NutrientKey, region: "Punjab", tag: "Iron rich" },
  { name: "Til Chikki", img: til, nutrient: "calcium" as NutrientKey, region: "Maharashtra", tag: "Bone strength" },
  { name: "Dal Makhani", img: dal, nutrient: "zinc" as NutrientKey, region: "Punjab", tag: "Zinc + protein" },
];

function Dashboard() {
  const profile = useProfile((s) => s.profile);
  const logs = useProfile((s) => s.logs);
  const addWater = useProfile((s) => s.addWater);
  const logFood = useProfile((s) => s.logFood);
  const [selected, setSelected] = useState<NutrientKey | null>(null);
  const [tipIdx] = useState(() => Math.floor(Math.random() * TIPS.length));

  if (!profile.onboarded) return <Navigate to="/onboarding" />;

  const day = Math.max(1, Math.floor((Date.now() - new Date(profile.startDate).getTime()) / 86400000) + 1);
  const lowest = NUTRIENTS.reduce((a, b) => (logs.nutrients[a.key] < logs.nutrients[b.key] ? a : b));
  const sel = selected ? NUTRIENTS.find((n) => n.key === selected)! : null;
  const tip = TIPS[tipIdx];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 md:py-10 overflow-x-hidden">
      <header className="mb-6">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-[color:var(--terracotta)]">
          Namaste {profile.name} 🌸
        </h1>
        <p className="text-[color:var(--terracotta)]/70 mt-1">Day {day} of your journey · {profile.state}</p>
      </header>

      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-3 lg:items-start">
        {/* Rangoli */}
        <section className="lg:col-span-2 folk-card grain p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h2 className="font-display text-xl font-bold text-[color:var(--terracotta)]">Nutrient Rangoli</h2>
            <span className="text-xs px-2 py-1 rounded-full bg-[color:var(--turmeric)]/20 text-[color:var(--terracotta)] font-semibold">Tap a petal</span>
          </div>
          <div className="grid gap-6 md:grid-cols-2 items-start">
            <NutrientRangoli values={logs.nutrients} onSelect={setSelected} selected={selected} />
            <div className="min-w-0">
              {sel ? (
                <div className="animate-[fade-in_0.3s_ease-out]">
                  <div className="text-4xl">{sel.emoji}</div>
                  <h3 className="font-display text-2xl font-bold text-[color:var(--terracotta)] mt-1">{sel.label}</h3>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex-1 h-3 rounded-full bg-[color:var(--cream)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${logs.nutrients[sel.key]}%`,
                          backgroundColor:
                            logs.nutrients[sel.key] < 40 ? "var(--cycle-pink)" : logs.nutrients[sel.key] < 70 ? "var(--turmeric)" : "var(--forest)",
                        }}
                      />
                    </div>
                    <span className="font-display font-bold text-[color:var(--terracotta)]">{logs.nutrients[sel.key]}%</span>
                  </div>
                  <p className="text-sm text-[color:var(--terracotta)]/75 mt-3">Try these foods to boost {sel.label}:</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {sel.foods.map((f) => (
                      <span key={f} className="px-3 py-1 rounded-full bg-[color:var(--forest)]/15 text-[color:var(--forest)] text-xs font-semibold">{f}</span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-[color:var(--terracotta)]/70">
                  <p className="text-sm">Your <strong className="text-[color:var(--cycle-pink)]">{lowest.label}</strong> is the petal that needs love today. Tap any petal to learn more.</p>
                  <ul className="mt-4 space-y-2 text-sm">
                    {NUTRIENTS.map((n) => (
                      <li key={n.key} className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 min-w-0">
                          <span className="w-6 text-center shrink-0">{n.emoji}</span>
                          <span className="truncate">{n.label}</span>
                        </span>
                        <span className="font-semibold text-[color:var(--terracotta)] shrink-0">{logs.nutrients[n.key]}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Water */}
        <section className="folk-card grain p-6 flex flex-col items-center w-full">
          <h2 className="font-display text-xl font-bold text-[color:var(--terracotta)] self-start">Hydration Matka</h2>
          <p className="text-xs text-[color:var(--terracotta)]/70 self-start mb-3">Tap to fill a glass</p>
          <div className="w-full max-w-sm">
            <WaterMatka current={logs.water} onAdd={addWater} />
          </div>
          <div className="mt-4 w-full text-center px-4 py-2 rounded-full bg-[color:var(--forest)]/15 text-[color:var(--forest)] text-sm font-semibold">
            💧 {logs.waterStreak} day streak!
          </div>
        </section>

        {/* Food recs */}
        <section className="lg:col-span-2 folk-card grain p-6">
          <h2 className="font-display text-xl font-bold text-[color:var(--terracotta)]">
            Based on your <span className="text-[color:var(--cycle-pink)]">{lowest.label}</span> dip…
          </h2>
          <p className="text-sm text-[color:var(--terracotta)]/70 mt-1">Quick-add to today's intake.</p>
          <div className="mt-4 flex gap-4 overflow-x-auto pb-2 -mx-2 px-2 snap-x">
            {FOODS.map((f) => (
              <div key={f.name} className="snap-start min-w-[140px] max-w-[180px] sm:min-w-[180px] folk-card overflow-hidden">
                <img src={f.img} alt={f.name} loading="lazy" width={400} height={400} className="w-full h-32 object-cover" />
                <div className="p-3">
                  <div className="font-display font-bold text-[color:var(--terracotta)]">{f.name}</div>
                  <div className="text-[10px] uppercase tracking-wider text-[color:var(--turmeric)] font-bold mt-0.5">{f.tag}</div>
                  <div className="text-[10px] text-[color:var(--terracotta)]/60 mt-0.5">📍 {f.region}</div>
                  <button
                    onClick={() => logFood(f.name, f.nutrient)}
                    className="mt-2 w-full py-1.5 rounded-full bg-[color:var(--turmeric)] text-[color:var(--terracotta)] text-xs font-bold hover:scale-[1.02] transition-transform"
                  >
                    + Add today
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tip */}
        <section className="folk-card grain p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-2 folk-border opacity-60" />
          <div className="absolute bottom-0 left-0 right-0 h-2 folk-border opacity-60" />
          <div className="text-xs uppercase tracking-wider text-[color:var(--cycle-pink)] font-bold">{tip.tag}</div>
          <p className="mt-2 font-display text-lg text-[color:var(--terracotta)] leading-snug break-words">"{tip.text}"</p>
          <div className="mt-3 text-xs text-[color:var(--terracotta)]/60">— Poshan Sakhi 🌸</div>
        </section>

        {/* Badges */}
        <section className="lg:col-span-3 folk-card grain p-6">
          <h2 className="font-display text-xl font-bold text-[color:var(--terracotta)]">Your Badge Shelf</h2>
          <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
            {BADGES.map((b) => {
              const earned = logs.badges.includes(b.key);
              return (
                <div
                  key={b.key}
                  className={`min-w-[120px] folk-card p-4 text-center transition-all ${
                    earned ? "" : "grayscale opacity-50"
                  }`}
                >
                  <div className={`text-4xl ${earned ? "animate-pulse" : ""}`}>{b.icon}</div>
                  <div className="mt-2 font-display font-bold text-[color:var(--terracotta)] text-sm">{b.label}</div>
                  <div className="text-[10px] mt-1 text-[color:var(--terracotta)]/60">{earned ? "Earned" : "Locked"}</div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link to="/akinator" className="px-4 py-2 rounded-full bg-[color:var(--terracotta)] text-[color:var(--cream)] text-sm font-semibold text-center flex-1 sm:flex-none">🦉 Try the Akinator</Link>
            <Link to="/chat" className="px-4 py-2 rounded-full border border-[color:var(--turmeric)] text-[color:var(--terracotta)] text-sm font-semibold text-center flex-1 sm:flex-none">🌸 Ask Sakhi</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
