import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useProfile } from "@/store/profile";
import ullu from "@/assets/gyaan-ullu.png";

export const Route = createFileRoute("/akinator")({ component: Akinator });

type Choice = { label: string; tags: string[] };
type Q = { id: string; q: string; choices: Choice[] };

const QUESTIONS: Q[] = [
  { id: "energy", q: "How's your energy these days?", choices: [
    { label: "Drained like monsoon mud 🌧", tags: ["iron", "vitD", "b12"] },
    { label: "Okay-ish, ups and downs", tags: ["magnesium"] },
    { label: "Buzzing like bees 🐝", tags: [] },
  ]},
  { id: "sleep", q: "And your sleep?", choices: [
    { label: "Tossing and turning", tags: ["magnesium", "vitD"] },
    { label: "Decent", tags: [] },
    { label: "Sleeping like a baby", tags: [] },
  ]},
  { id: "cycle", q: "How are your cycles lately?", choices: [
    { label: "Painful cramps 🌶", tags: ["magnesium", "iron"] },
    { label: "Heavy flow", tags: ["iron"] },
    { label: "Smooth sailing 🌊", tags: [] },
    { label: "Doesn't apply", tags: [] },
  ]},
  { id: "skin", q: "Your skin and hair?", choices: [
    { label: "Dry, dull, falling hair", tags: ["zinc", "b12", "iron"] },
    { label: "Breaking out", tags: ["zinc"] },
    { label: "Glowing like haldi ✨", tags: [] },
  ]},
  { id: "bones", q: "Joint or back aches?", choices: [
    { label: "Often", tags: ["calcium", "vitD"] },
    { label: "Sometimes", tags: ["calcium"] },
    { label: "Rarely", tags: [] },
  ]},
  { id: "mood", q: "How's your mood?", choices: [
    { label: "Anxious, foggy", tags: ["b12", "magnesium"] },
    { label: "Normal", tags: [] },
    { label: "Feeling great", tags: [] },
  ]},
  { id: "diet", q: "What did you eat yesterday — be honest 🙈", choices: [
    { label: "Mostly maggi/snacks", tags: ["iron", "zinc", "b12"] },
    { label: "Roti-sabzi-dal", tags: [] },
    { label: "Lots of fresh greens", tags: [] },
  ]},
  { id: "sun", q: "When did you last sit in the sun?", choices: [
    { label: "Can't remember", tags: ["vitD"] },
    { label: "A few days ago", tags: ["vitD"] },
    { label: "Today!", tags: [] },
  ]},
];

const NUTRIENT_FOODS: Record<string, { label: string; foods: string[] }> = {
  iron: { label: "Iron", foods: ["Palak", "Ragi", "Dates", "Bajra roti"] },
  vitD: { label: "Vitamin D", foods: ["Morning sun", "Mushrooms", "Egg yolk"] },
  b12: { label: "Vitamin B12", foods: ["Curd", "Paneer", "Eggs", "Milk"] },
  zinc: { label: "Zinc", foods: ["Pumpkin seeds", "Chana", "Cashews"] },
  calcium: { label: "Calcium", foods: ["Ragi", "Til (sesame)", "Curd", "Methi"] },
  magnesium: { label: "Magnesium", foods: ["Almonds", "Banana", "Spinach", "Dark chocolate"] },
};

function Akinator() {
  const unlockBadge = useProfile((s) => s.unlockBadge);
  const [step, setStep] = useState(-1);
  const [scores, setScores] = useState<Record<string, number>>({});

  const start = () => { setStep(0); setScores({}); };

  const pick = (c: Choice) => {
    const next = { ...scores };
    c.tags.forEach((t) => { next[t] = (next[t] || 0) + 1; });
    setScores(next);
    if (step < QUESTIONS.length - 1) setStep(step + 1);
    else { setStep(QUESTIONS.length); unlockBadge("akinator"); }
  };

  const total = QUESTIONS.length;
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const top = ranked[0];
  const confidence = top ? Math.min(100, Math.round((top[1] / total) * 200)) : 0;

  if (step === -1) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 text-center">
        <img src={ullu} alt="Gyaan Ullu" width={256} height={256} className="w-48 mx-auto drop-shadow-xl animate-[scale-in_0.5s_ease-out]" loading="lazy" />
        <h1 className="font-display text-4xl font-bold text-[color:var(--terracotta)] mt-4">Gyaan Ullu 🦉</h1>
        <p className="mt-3 text-lg text-[color:var(--terracotta)]/80 max-w-md mx-auto">
          "Tell me how you're feeling… I'll figure out what your body needs."
        </p>
        <button onClick={start} className="mt-8 px-8 py-3 rounded-full bg-[color:var(--turmeric)] text-[color:var(--terracotta)] font-bold shadow-folk hover:scale-[1.03] transition-transform">
          Begin the riddle →
        </button>
      </div>
    );
  }

  if (step >= total) {
    if (!top) {
      return (
        <Result title="You're glowing! ✨" body="No major deficiencies detected. Keep your daily rituals strong." />
      );
    }
    const nut = NUTRIENT_FOODS[top[0]] ?? { label: top[0], foods: [] };
    return (
      <Result
        title={`Your body is whispering about ${nut.label}`}
        confidence={confidence}
        foods={nut.foods}
        body={`Based on your answers, ${nut.label} looks low. Try the foods below for a week and re-check how you feel.`}
      />
    );
  }

  const Qn = QUESTIONS[step];
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* diya trail */}
      <div className="flex justify-center gap-2 mb-6">
        {QUESTIONS.map((_, i) => (
          <span key={i} className={`text-lg transition-all ${i <= step ? "opacity-100" : "opacity-25 grayscale"}`}>
            🪔
          </span>
        ))}
      </div>
      <div className="folk-card grain p-6 md:p-8 animate-[fade-in_0.4s_ease-out]" key={Qn.id}>
        <div className="text-xs uppercase tracking-wider text-[color:var(--turmeric)] font-bold">Question {step + 1} of {total}</div>
        <h2 className="font-display text-2xl md:text-3xl font-bold text-[color:var(--terracotta)] mt-1">{Qn.q}</h2>
        <div className="mt-6 grid gap-3">
          {Qn.choices.map((c) => (
            <button
              key={c.label}
              onClick={() => pick(c)}
              className="text-left p-4 rounded-2xl border-2 border-[color:var(--turmeric)]/25 bg-[color:var(--cream)] hover:border-[color:var(--turmeric)] hover:bg-[color:var(--turmeric)]/10 hover:shadow-folk transition-all font-display font-semibold text-[color:var(--terracotta)]"
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Result({ title, body, confidence, foods }: { title: string; body: string; confidence?: number; foods?: string[] }) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="folk-card grain p-8 text-center animate-[scale-in_0.4s_ease-out]">
        <div className="text-5xl">🦉</div>
        <h1 className="font-display text-3xl font-bold text-[color:var(--terracotta)] mt-3">{title}</h1>
        <p className="mt-3 text-[color:var(--terracotta)]/80">{body}</p>
        {typeof confidence === "number" && (
          <div className="mt-6">
            <div className="text-xs font-semibold text-[color:var(--terracotta)]/60 uppercase tracking-wider">Confidence</div>
            <div className="mt-1 h-3 rounded-full bg-[color:var(--cream)] overflow-hidden max-w-xs mx-auto">
              <div className="h-full bg-[color:var(--turmeric)]" style={{ width: `${confidence}%` }} />
            </div>
            <div className="text-sm font-bold text-[color:var(--terracotta)] mt-1">{confidence}%</div>
          </div>
        )}
        {foods && foods.length > 0 && (
          <div className="mt-6">
            <div className="text-xs font-semibold text-[color:var(--terracotta)]/60 uppercase tracking-wider">Try this week</div>
            <div className="mt-2 flex flex-wrap gap-2 justify-center">
              {foods.map((f) => (
                <span key={f} className="px-3 py-1 rounded-full bg-[color:var(--forest)]/15 text-[color:var(--forest)] text-sm font-semibold">{f}</span>
              ))}
            </div>
          </div>
        )}
        <div className="mt-6 px-3 py-2 rounded-full bg-[color:var(--cycle-pink)]/15 text-[color:var(--cycle-pink)] text-xs font-bold inline-block">
          🦉 Badge unlocked: Body Whisperer
        </div>
        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          <Link to="/expert" className="px-5 py-2 rounded-full bg-[color:var(--terracotta)] text-[color:var(--cream)] text-sm font-bold">Talk to an Expert</Link>
          <Link to="/dashboard" className="px-5 py-2 rounded-full border border-[color:var(--turmeric)] text-[color:var(--terracotta)] text-sm font-bold">Back to Dashboard</Link>
        </div>
      </div>
    </div>
  );
}
