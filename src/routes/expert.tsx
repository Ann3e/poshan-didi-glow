import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useProfile } from "@/store/profile";

export const Route = createFileRoute("/expert")({ component: Expert });

const EXPERTS = [
  { name: "Dr. Priya Menon", spec: "PCOS & Hormonal", langs: ["Hindi", "English", "Malayalam"], rating: 4.9, reviews: 312, distance: "2.3 km", available: true, free: false, fee: 499, emoji: "👩‍⚕️" },
  { name: "Dr. Anjali Sharma", spec: "Pregnancy Nutrition", langs: ["Hindi", "English"], rating: 4.8, reviews: 198, distance: "Online", available: true, free: true, fee: 0, emoji: "🤱" },
  { name: "Dr. Kavitha Reddy", spec: "Anaemia & Teen Health", langs: ["Telugu", "English"], rating: 4.7, reviews: 87, distance: "5.1 km", available: false, free: false, fee: 349, emoji: "👩‍🔬" },
  { name: "Dr. Meera Joshi", spec: "Holistic & Ayurvedic", langs: ["Marathi", "Hindi", "English"], rating: 5.0, reviews: 156, distance: "Online", available: true, free: false, fee: 599, emoji: "🧘‍♀️" },
];

type Stage = "browse" | "matching" | "matched";

function Expert() {
  const profile = useProfile((s) => s.profile);
  const [filter, setFilter] = useState<"all" | "free" | "online">("all");
  const [stage, setStage] = useState<Stage>("browse");
  const [chosen, setChosen] = useState<typeof EXPERTS[number] | null>(null);

  const filtered = EXPERTS.filter((e) =>
    filter === "all" ? true : filter === "free" ? e.free : e.distance === "Online"
  );

  const book = (e: typeof EXPERTS[number]) => {
    setChosen(e);
    setStage("matching");
    setTimeout(() => setStage("matched"), 2200);
  };

  if (stage === "matching") {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="relative w-32 h-32 mx-auto">
          <div className="absolute inset-0 rounded-full border-4 border-[color:var(--turmeric)] border-t-transparent animate-spin" />
          <div className="absolute inset-0 grid place-items-center text-5xl animate-[flicker_1.4s_ease-in-out_infinite]">🪔</div>
        </div>
        <h2 className="font-display text-2xl font-bold text-[color:var(--terracotta)] mt-6">Finding your expert…</h2>
        <p className="text-sm text-[color:var(--terracotta)]/70 mt-2">Connecting you with {chosen?.name}</p>
      </div>
    );
  }

  if (stage === "matched" && chosen) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 text-center">
        <div className="folk-card grain p-8 animate-[scale-in_0.4s_ease-out]">
          <div className="text-7xl">{chosen.emoji}</div>
          <div className="text-xs uppercase tracking-wider text-[color:var(--forest)] font-bold mt-3">Match confirmed</div>
          <h2 className="font-display text-2xl font-bold text-[color:var(--terracotta)] mt-1">{chosen.name}</h2>
          <p className="text-sm text-[color:var(--terracotta)]/70 mt-1">{chosen.spec}</p>
          <div className="mt-6 px-4 py-3 rounded-xl bg-[color:var(--turmeric)]/10 border border-[color:var(--turmeric)]/30 text-sm text-[color:var(--terracotta)]">
            🩺 {chosen.name.split(" ")[1]} is reviewing your profile…<br />
            <span className="text-xs text-[color:var(--terracotta)]/70">Session starting in ~2 min</span>
          </div>
          <button onClick={() => setStage("browse")} className="mt-6 text-sm text-[color:var(--terracotta)]/70 underline">Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-display text-3xl font-bold text-[color:var(--terracotta)]">Connect with a Nutritionist 🪔</h1>
      <p className="text-[color:var(--terracotta)]/70 mt-1">
        {profile.district || profile.state ? `Near ${profile.district || profile.state}` : "Online & in your district"}
      </p>

      {/* Premium banner */}
      <div className="mt-5 folk-card grain p-5 flex flex-wrap items-center justify-between gap-3 border-2 border-[color:var(--turmeric)]">
        <div>
          <div className="text-xs uppercase tracking-wider text-[color:var(--turmeric)] font-bold">Poshan+ 🌼</div>
          <div className="font-display text-lg text-[color:var(--terracotta)] font-bold">Unlock full resources + priority expert access</div>
          <div className="text-xs text-[color:var(--terracotta)]/70 mt-1">Basic free · Poshan+ ₹149/mo · Poshan Pro ₹349/mo (with expert credits)</div>
        </div>
        <button className="px-5 py-2.5 rounded-full bg-[color:var(--terracotta)] text-[color:var(--cream)] font-bold text-sm">Upgrade</button>
      </div>

      <div className="mt-6 flex gap-2">
        {(["all", "free", "online"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold capitalize ${
              filter === f ? "bg-[color:var(--turmeric)] text-[color:var(--terracotta)] shadow-folk" : "bg-[color:var(--cream)] border border-[color:var(--turmeric)]/30 text-[color:var(--terracotta)]/70"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-5 grid sm:grid-cols-2 gap-4">
        {filtered.map((e) => (
          <article key={e.name} className="folk-card grain p-5">
            <div className="flex items-start gap-4">
              <div className="text-5xl">{e.emoji}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-bold text-[color:var(--terracotta)]">{e.name}</h3>
                  {e.available && <span className="w-2 h-2 rounded-full bg-[color:var(--forest)] animate-pulse" />}
                </div>
                <div className="text-xs text-[color:var(--terracotta)]/70">{e.spec}</div>
                <div className="text-xs text-[color:var(--terracotta)]/70 mt-1">⭐ {e.rating} · {e.reviews} reviews</div>
                <div className="mt-1 text-xs text-[color:var(--terracotta)]/60">📍 {e.distance} · 🗣 {e.langs.join(", ")}</div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className={`text-sm font-bold ${e.free ? "text-[color:var(--forest)]" : "text-[color:var(--terracotta)]"}`}>
                {e.free ? "Free" : `₹${e.fee}/session`}
              </span>
              <button
                onClick={() => book(e)}
                disabled={!e.available}
                className="px-4 py-2 rounded-full bg-[color:var(--turmeric)] text-[color:var(--terracotta)] text-sm font-bold disabled:opacity-40"
              >
                {e.available ? "Book Now" : "Next slot tomorrow"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
