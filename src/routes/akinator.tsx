import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useProfile } from "@/store/profile";
import { SYMPTOMS, NUTRIENT_FOODS, type NutrientKey } from "@/lib/data";
import ullu from "@/assets/gyaan-ullu.png";

export const Route = createFileRoute("/akinator")({ component: Akinator });

const MAX_QUESTIONS = 8;
// Yes/Sometimes/No multipliers
const ANSWER_MULT: Record<string, number> = { yes: 1, sometimes: 0.5, no: 0 };

type Answer = { id: string; value: "yes" | "sometimes" | "no" };

function infoGain(
  symptomId: string,
  scores: Record<string, number>,
): number {
  const sym = SYMPTOMS.find((s) => s.id === symptomId)!;
  // Score = sum of weights across the nutrients this symptom touches,
  // discounted by how much we already know (low uncertainty = low gain).
  let gain = 0;
  for (const [nut, w] of Object.entries(sym.weights)) {
    const current = scores[nut] ?? 0;
    // Decay: as a nutrient's score grows, marginal gain shrinks.
    const uncertainty = 1 / (1 + current * 0.4);
    gain += (w as number) * uncertainty;
  }
  return gain;
}

function pickNext(asked: Set<string>, scores: Record<string, number>): string | null {
  const remaining = SYMPTOMS.filter((s) => !asked.has(s.id));
  if (remaining.length === 0) return null;
  let best = remaining[0];
  let bestGain = -Infinity;
  for (const s of remaining) {
    const g = infoGain(s.id, scores);
    if (g > bestGain) { bestGain = g; best = s; }
  }
  return best.id;
}

function Akinator() {
  const unlockBadge = useProfile((s) => s.unlockBadge);
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [done, setDone] = useState(false);

  const scores = useMemo(() => {
    const acc: Record<string, number> = {};
    for (const a of answers) {
      const sym = SYMPTOMS.find((s) => s.id === a.id)!;
      const mult = ANSWER_MULT[a.value];
      if (mult === 0) continue;
      for (const [nut, w] of Object.entries(sym.weights)) {
        acc[nut] = (acc[nut] ?? 0) + (w as number) * mult;
      }
    }
    return acc;
  }, [answers]);

  const asked = useMemo(() => new Set(answers.map((a) => a.id)), [answers]);
  const currentId = useMemo(
    () => (done ? null : pickNext(asked, scores)),
    [asked, scores, done],
  );
  const current = currentId ? SYMPTOMS.find((s) => s.id === currentId)! : null;

  const start = () => { setStarted(true); setAnswers([]); setDone(false); };

  const answer = (value: Answer["value"]) => {
    if (!current) return;
    const nextAnswers = [...answers, { id: current.id, value }];
    setAnswers(nextAnswers);
    if (nextAnswers.length >= MAX_QUESTIONS) {
      setDone(true);
      unlockBadge("akinator");
    }
  };

  if (!started) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 text-center">
        <img src={ullu} alt="Gyaan Ullu" width={256} height={256} className="w-48 mx-auto drop-shadow-xl animate-[scale-in_0.5s_ease-out]" loading="lazy" />
        <h1 className="font-display text-4xl font-bold text-[color:var(--terracotta)] mt-4">Gyaan Ullu 🦉</h1>
        <p className="mt-3 text-lg text-[color:var(--terracotta)]/80 max-w-md mx-auto">
          "Tell me how you're feeling… I'll figure out what your body needs in {MAX_QUESTIONS} smart questions."
        </p>
        <button onClick={start} className="mt-8 px-8 py-3 rounded-full bg-[color:var(--turmeric)] text-[color:var(--terracotta)] font-bold shadow-folk hover:scale-[1.03] transition-transform">
          Begin the riddle →
        </button>
      </div>
    );
  }

  if (done || !current) {
    const ranked = Object.entries(scores)
      .filter(([k]) => NUTRIENT_FOODS[k as NutrientKey])
      .sort((a, b) => b[1] - a[1]);
    const top = ranked[0];
    if (!top || top[1] === 0) {
      return <Result title="You're glowing! ✨" body="No major deficiency signals detected. Keep your daily rituals strong." />;
    }
    const nut = NUTRIENT_FOODS[top[0] as NutrientKey];
    const maxPossible = SYMPTOMS.reduce((m, s) => {
      const w = (s.weights as Record<string, number>)[top[0]];
      return m + (w ?? 0);
    }, 0);
    const confidence = Math.min(100, Math.round((top[1] / Math.max(1, maxPossible)) * 130));
    const others = ranked.slice(1, 3).map(([k]) => NUTRIENT_FOODS[k as NutrientKey]?.label).filter(Boolean) as string[];
    return (
      <Result
        title={`Your body is whispering about ${nut.label}`}
        body={`Based on your answers, ${nut.label} looks low. Try the foods below for a week and re-check how you feel.`}
        confidence={confidence}
        foods={nut.foods}
        others={others}
        onRetake={start}
      />
    );
  }

  const step = answers.length; // 0-indexed
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex justify-center gap-2 mb-6">
        {Array.from({ length: MAX_QUESTIONS }).map((_, i) => (
          <span key={i} className={`text-lg transition-all ${i <= step ? "opacity-100" : "opacity-25 grayscale"}`}>
            🪔
          </span>
        ))}
      </div>
      <div className="folk-card grain p-6 md:p-8 animate-[fade-in_0.4s_ease-out]" key={current.id}>
        <div className="text-xs uppercase tracking-wider text-[color:var(--turmeric)] font-bold">
          Question {step + 1} of {MAX_QUESTIONS}
        </div>
        <h2 className="font-display text-2xl md:text-3xl font-bold text-[color:var(--terracotta)] mt-1">{current.q}</h2>
        <div className="mt-6 grid gap-3">
          {([
            { v: "yes", label: "Yes, often 🌶" },
            { v: "sometimes", label: "Sometimes" },
            { v: "no", label: "No, not really" },
          ] as const).map((opt) => (
            <button
              key={opt.v}
              onClick={() => answer(opt.v)}
              className="text-left p-4 rounded-2xl border-2 border-[color:var(--turmeric)]/25 bg-[color:var(--cream)] hover:border-[color:var(--turmeric)] hover:bg-[color:var(--turmeric)]/10 hover:shadow-folk transition-all font-display font-semibold text-[color:var(--terracotta)]"
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Result({
  title, body, confidence, foods, others, onRetake,
}: {
  title: string; body: string; confidence?: number; foods?: string[]; others?: string[]; onRetake?: () => void;
}) {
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
        {others && others.length > 0 && (
          <div className="mt-4 text-xs text-[color:var(--terracotta)]/60">
            Also worth watching: {others.join(", ")}
          </div>
        )}
        <div className="mt-6 px-3 py-2 rounded-full bg-[color:var(--cycle-pink)]/15 text-[color:var(--cycle-pink)] text-xs font-bold inline-block">
          🦉 Badge unlocked: Body Whisperer
        </div>
        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          {onRetake && (
            <button onClick={onRetake} className="px-5 py-2 rounded-full border border-[color:var(--turmeric)] text-[color:var(--terracotta)] text-sm font-bold">
              Retake riddle
            </button>
          )}
          <Link to="/expert" className="px-5 py-2 rounded-full bg-[color:var(--terracotta)] text-[color:var(--cream)] text-sm font-bold">Talk to an Expert</Link>
          <Link to="/dashboard" className="px-5 py-2 rounded-full border border-[color:var(--turmeric)] text-[color:var(--terracotta)] text-sm font-bold">Back to Dashboard</Link>
        </div>
      </div>
    </div>
  );
}
