import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import ragi from "@/assets/food-ragi.jpg";
import palak from "@/assets/food-palak.jpg";
import til from "@/assets/food-til.jpg";
import dal from "@/assets/food-dal.jpg";

export const Route = createFileRoute("/resources")({ component: Resources });

const TABS = ["Exercise", "Recipes", "Guides", "Community"] as const;
type Tab = (typeof TABS)[number];

const RECIPES = [
  { name: "Ragi Ladoo", img: ragi, region: "Karnataka", time: "20 min", target: "Calcium + B12", premium: false },
  { name: "Palak Paneer", img: palak, region: "Punjab", time: "30 min", target: "Iron + Protein", premium: false },
  { name: "Til Chikki", img: til, region: "Maharashtra", time: "15 min", target: "Bone strength", premium: false },
  { name: "Dal Makhani", img: dal, region: "Punjab", time: "45 min", target: "Zinc + Magnesium", premium: true },
];

const EXERCISES = [
  { name: "Yoga for Period Pain", duration: "15 min", level: "Low", goal: "Cycle ease", premium: false },
  { name: "Morning Surya Namaskar", duration: "10 min", level: "Medium", goal: "Energy", premium: false },
  { name: "Bone Strength Flow", duration: "25 min", level: "Medium", goal: "Bone Health", premium: true },
  { name: "Postnatal Recovery", duration: "30 min", level: "Low", goal: "Pregnancy Prep", premium: true },
];

const GUIDES = [
  { title: "Understanding Your Cycle", read: "8 min", progress: 40 },
  { title: "Iron-Rich Foods by Region", read: "12 min", progress: 0 },
  { title: "Monsoon Nutrition Guide", read: "6 min", progress: 100 },
  { title: "PCOS & Diet — A Beginner's Map", read: "15 min", progress: 25 },
];

const CIRCLES = [
  { name: "PCOS Warriors", members: 1284, emoji: "🪷" },
  { name: "Pregnancy Prep", members: 856, emoji: "🤱" },
  { name: "Teen Nutrition", members: 642, emoji: "🌱" },
  { name: "Rural Health Sisters", members: 2103, emoji: "🌾" },
];

function Resources() {
  const [tab, setTab] = useState<Tab>("Recipes");
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-[color:var(--terracotta)]">Resources 📿</h1>
      <p className="text-[color:var(--terracotta)]/70 mt-1">Recipes, movement, wisdom — rooted in your region.</p>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
              tab === t ? "bg-[color:var(--turmeric)] text-[color:var(--terracotta)] shadow-folk" : "bg-[color:var(--cream)] text-[color:var(--terracotta)]/70 border border-[color:var(--turmeric)]/30"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-6 animate-[fade-in_0.3s_ease-out]" key={tab}>
        {tab === "Recipes" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {RECIPES.map((r) => (
              <article key={r.name} className="folk-card overflow-hidden relative">
                {r.premium && <Lock />}
                <img src={r.img} alt={r.name} loading="lazy" width={400} height={400} className="w-full h-40 object-cover" />
                <div className="p-4">
                  <h3 className="font-display font-bold text-[color:var(--terracotta)]">{r.name}</h3>
                  <div className="text-xs text-[color:var(--turmeric)] font-semibold mt-1">{r.target}</div>
                  <div className="text-xs text-[color:var(--terracotta)]/60 mt-2">📍 {r.region} · ⏱ {r.time}</div>
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === "Exercise" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {EXERCISES.map((e) => (
              <article key={e.name} className="folk-card p-5 relative">
                {e.premium && <Lock />}
                <div className="text-3xl">🧘‍♀️</div>
                <h3 className="font-display font-bold text-[color:var(--terracotta)] mt-2">{e.name}</h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Pill>{e.level}</Pill><Pill>{e.duration}</Pill><Pill>{e.goal}</Pill>
                </div>
              </article>
            ))}
          </div>
        )}

        {tab === "Guides" && (
          <div className="space-y-3">
            {GUIDES.map((g) => (
              <article key={g.title} className="folk-card p-4 flex items-center gap-4">
                <div className="text-3xl">📖</div>
                <div className="flex-1">
                  <h3 className="font-display font-bold text-[color:var(--terracotta)]">{g.title}</h3>
                  <div className="text-xs text-[color:var(--terracotta)]/60 mt-1">{g.read} read</div>
                  <div className="mt-2 h-1.5 rounded-full bg-[color:var(--cream)] overflow-hidden">
                    <div className="h-full bg-[color:var(--forest)]" style={{ width: `${g.progress}%` }} />
                  </div>
                </div>
                <span className="text-xs font-semibold text-[color:var(--forest)]">{g.progress}%</span>
              </article>
            ))}
          </div>
        )}

        {tab === "Community" && (
          <div className="grid sm:grid-cols-2 gap-4">
            {CIRCLES.map((c) => (
              <article key={c.name} className="folk-card p-5 flex items-center gap-4">
                <div className="text-4xl">{c.emoji}</div>
                <div className="flex-1">
                  <h3 className="font-display font-bold text-[color:var(--terracotta)]">{c.name}</h3>
                  <div className="text-xs text-[color:var(--terracotta)]/60">{c.members.toLocaleString()} sisters</div>
                </div>
                <button className="px-4 py-2 rounded-full bg-[color:var(--turmeric)] text-[color:var(--terracotta)] text-sm font-bold">Join</button>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return <span className="px-2 py-0.5 rounded-full bg-[color:var(--turmeric)]/15 text-[color:var(--terracotta)] text-[10px] font-semibold">{children}</span>;
}
function Lock() {
  return (
    <div className="absolute top-2 right-2 z-10 px-2 py-1 rounded-full bg-[color:var(--terracotta)] text-[color:var(--turmeric)] text-[10px] font-bold flex items-center gap-1">
      🔒 Poshan+
    </div>
  );
}
