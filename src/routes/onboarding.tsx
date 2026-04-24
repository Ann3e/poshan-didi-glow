import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useProfile } from "@/store/profile";
import { DIETS, GOALS, STATES } from "@/lib/data";

export const Route = createFileRoute("/onboarding")({ component: Onboarding });

function Onboarding() {
  const navigate = useNavigate();
  const { profile, setProfile, completeOnboarding } = useProfile();
  const [step, setStep] = useState(1);
  const [showConfetti, setShowConfetti] = useState(false);

  const next = () => {
    if (step < 4) setStep(step + 1);
    else {
      completeOnboarding();
      setShowConfetti(true);
      setTimeout(() => navigate({ to: "/dashboard" }), 1400);
    }
  };
  const back = () => step > 1 && setStep(step - 1);

  const canNext =
    (step === 1 && profile.name.trim().length > 0) ||
    (step === 2 && profile.diet !== "") ||
    (step === 3 && profile.state !== "" && profile.area !== "") ||
    step === 4;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 md:py-14 relative">
      {/* Rangoli dot progress */}
      <div className="flex justify-center gap-3 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="relative">
            <div
              className={`w-4 h-4 rounded-full border-2 transition-all duration-500 ${
                i <= step
                  ? "bg-[color:var(--turmeric)] border-[color:var(--turmeric)] shadow-glow"
                  : "border-[color:var(--terracotta)]/40 bg-transparent"
              }`}
            />
            {i < 4 && (
              <div className={`absolute top-1/2 left-full w-6 h-0.5 -translate-y-1/2 ${i < step ? "bg-[color:var(--turmeric)]" : "bg-[color:var(--terracotta)]/20"}`} />
            )}
          </div>
        ))}
      </div>

      <div className="folk-card grain p-6 md:p-10 animate-[fade-in_0.4s_ease-out]" key={step}>
        {step === 1 && (
          <>
            <h2 className="font-display text-3xl font-bold text-[color:var(--terracotta)]">Namaste 🙏</h2>
            <p className="text-[color:var(--terracotta)]/70 mt-1">Let's get to know you, didi.</p>
            <div className="mt-6 space-y-5">
              <Field label="Your first name">
                <input
                  value={profile.name}
                  onChange={(e) => setProfile({ name: e.target.value })}
                  placeholder="Aanya"
                  className="w-full px-4 py-3 rounded-xl bg-[color:var(--cream)] border border-[color:var(--turmeric)]/40 focus:border-[color:var(--turmeric)] focus:outline-none focus:ring-4 focus:ring-[color:var(--turmeric)]/20 font-display text-lg"
                />
              </Field>
              <Slider label={`Age — ${profile.age}`} min={13} max={60} value={profile.age} onChange={(v) => setProfile({ age: v })} />
              <Slider label={`Height — ${profile.height} cm`} min={130} max={200} value={profile.height} onChange={(v) => setProfile({ height: v })} />
              <Slider label={`Weight — ${profile.weight} kg`} min={30} max={120} value={profile.weight} onChange={(v) => setProfile({ weight: v })} />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="font-display text-3xl font-bold text-[color:var(--terracotta)]">What's on your plate?</h2>
            <p className="text-[color:var(--terracotta)]/70 mt-1">Choose what you eat — we'll personalise from here.</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {DIETS.map((d) => {
                const sel = profile.diet === d.key;
                return (
                  <button
                    key={d.key}
                    onClick={() => setProfile({ diet: d.key })}
                    className={`p-5 rounded-2xl text-left transition-all border-2 ${
                      sel
                        ? "border-[color:var(--turmeric)] bg-[color:var(--turmeric)]/10 shadow-folk animate-[bloom_0.5s_ease-out]"
                        : "border-[color:var(--turmeric)]/20 bg-[color:var(--cream)] hover:border-[color:var(--turmeric)]/60"
                    }`}
                  >
                    <div className="text-3xl">{d.emoji}</div>
                    <div className="mt-2 font-display font-bold text-[color:var(--terracotta)]">{d.label}</div>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="font-display text-3xl font-bold text-[color:var(--terracotta)]">Where do you call home?</h2>
            <p className="text-[color:var(--terracotta)]/70 mt-1">Your region helps us recommend locally available, affordable foods.</p>
            <div className="mt-6 space-y-4">
              <Field label="State">
                <select
                  value={profile.state}
                  onChange={(e) => setProfile({ state: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-[color:var(--cream)] border border-[color:var(--turmeric)]/40 focus:outline-none focus:ring-4 focus:ring-[color:var(--turmeric)]/20"
                >
                  <option value="">Select your state…</option>
                  {STATES.map((s) => (<option key={s} value={s}>{s}</option>))}
                </select>
              </Field>
              <Field label="District">
                <input
                  value={profile.district}
                  onChange={(e) => setProfile({ district: e.target.value })}
                  placeholder="e.g. Pune"
                  className="w-full px-4 py-3 rounded-xl bg-[color:var(--cream)] border border-[color:var(--turmeric)]/40 focus:outline-none focus:ring-4 focus:ring-[color:var(--turmeric)]/20"
                />
              </Field>
              <Field label="Where do you live?">
                <div className="flex gap-2 p-1 rounded-full bg-[color:var(--cream)] border border-[color:var(--turmeric)]/30">
                  {(["urban", "rural"] as const).map((a) => (
                    <button
                      key={a}
                      onClick={() => setProfile({ area: a })}
                      className={`flex-1 py-2 rounded-full text-sm font-semibold capitalize transition-all ${
                        profile.area === a ? "bg-[color:var(--turmeric)] text-[color:var(--terracotta)] shadow-folk" : "text-[color:var(--terracotta)]/70"
                      }`}
                    >
                      {a === "urban" ? "🏙️ Urban" : "🌾 Rural"}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h2 className="font-display text-3xl font-bold text-[color:var(--terracotta)]">What are you working towards?</h2>
            <p className="text-[color:var(--terracotta)]/70 mt-1">Pick any that resonate. (Optional)</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {GOALS.map((g) => {
                const sel = profile.goals.includes(g);
                return (
                  <button
                    key={g}
                    onClick={() =>
                      setProfile({
                        goals: sel ? profile.goals.filter((x) => x !== g) : [...profile.goals, g],
                      })
                    }
                    className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all ${
                      sel
                        ? "border-[color:var(--cycle-pink)] bg-[color:var(--cycle-pink)]/15 text-[color:var(--cycle-pink)]"
                        : "border-[color:var(--turmeric)]/30 text-[color:var(--terracotta)]/80 hover:border-[color:var(--turmeric)]"
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          <button
            onClick={back}
            disabled={step === 1}
            className="px-4 py-2 rounded-full text-[color:var(--terracotta)]/70 font-medium disabled:opacity-30"
          >
            ← Back
          </button>
          <button
            onClick={next}
            disabled={!canNext}
            className="px-6 py-3 rounded-full bg-[color:var(--turmeric)] text-[color:var(--terracotta)] font-bold shadow-folk disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.02] transition-transform"
          >
            {step < 4 ? "आगे बढ़ें →" : "Begin 🌸"}
          </button>
        </div>
      </div>

      {showConfetti && (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
          {Array.from({ length: 30 }).map((_, i) => (
            <span
              key={i}
              className="absolute text-2xl animate-[petal-fall_2s_ease-out_forwards]"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-30px`,
                animationDelay: `${Math.random() * 0.6}s`,
              }}
            >
              {["🌼", "🌸", "🪷"][i % 3]}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-[color:var(--terracotta)]/80">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function Slider({ label, min, max, value, onChange }: { label: string; min: number; max: number; value: number; onChange: (v: number) => void }) {
  return (
    <Field label={label}>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="w-full accent-[color:var(--turmeric)]"
      />
    </Field>
  );
}
