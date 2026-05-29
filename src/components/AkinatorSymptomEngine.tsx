import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  SYMPTOMS,
  SYMPTOM_LABELS,
  MAX_QUESTIONS,
  bayesUpdate,
  capBaselineScores,
  getBestSymptomIndex,
  getRiskLabel,
  rankNutrientResults,
  shouldStopQuestioning,
  type NutrientResult,
} from "@/lib/akinator-engine";

type Phase = "loading" | "questioning" | "done";

type Props = {
  baselineScores: number[] | null;
  onComplete?: (finalScores: number[]) => void;
};

function riskColor(score: number): string {
  if (score >= 0.75) return "var(--cycle-pink)";
  if (score >= 0.5) return "var(--turmeric)";
  return "var(--forest)";
}

export function AkinatorSymptomEngine({ baselineScores, onComplete }: Props) {
  const [scores, setScores] = useState<number[] | null>(null);
  const [askedSet, setAskedSet] = useState<Set<number>>(() => new Set());
  const [questionCount, setQuestionCount] = useState(0);
  const [currentSymptomIdx, setCurrentSymptomIdx] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");

  const initAkinator = useCallback((xgboostScores: number[]) => {
    const capped = capBaselineScores(xgboostScores);
    setScores(capped);
    setAskedSet(new Set());
    setQuestionCount(0);
    setCurrentSymptomIdx(getBestSymptomIndex(capped, new Set()));
    setPhase("questioning");
  }, []);

  useEffect(() => {
    if (baselineScores && baselineScores.length === 7) {
      initAkinator(baselineScores);
    }
  }, [baselineScores, initAkinator]);

  const handleAnswer = (answerYes: boolean) => {
    if (scores === null || currentSymptomIdx === null) return;

    const newScores = bayesUpdate(scores, currentSymptomIdx, answerYes);
    const newAsked = new Set([...askedSet, currentSymptomIdx]);
    const newCount = questionCount + 1;

    if (shouldStopQuestioning(newCount, newScores)) {
      setScores(newScores);
      setAskedSet(newAsked);
      setQuestionCount(newCount);
      setPhase("done");
      onComplete?.(newScores);
    } else {
      const nextIdx = getBestSymptomIndex(newScores, newAsked);
      setScores(newScores);
      setAskedSet(newAsked);
      setQuestionCount(newCount);
      setCurrentSymptomIdx(nextIdx);
    }
  };

  if (phase === "loading" || scores === null) {
    return (
      <div className="folk-card grain p-8 text-center animate-[fade-in_0.3s_ease-out]">
        <div className="text-4xl animate-pulse">🦉</div>
        <p className="mt-3 font-display text-lg text-[color:var(--terracotta)]">Reading your baseline…</p>
      </div>
    );
  }

  if (phase === "done") {
    const results = rankNutrientResults(scores);
    return <ResultsCard results={results} />;
  }

  const symptomKey = SYMPTOMS[currentSymptomIdx!];
  const label = SYMPTOM_LABELS[symptomKey];

  return (
    <div className="animate-[fade-in_0.4s_ease-out]">
      <div className="text-center text-sm font-semibold text-[color:var(--terracotta)]/70 mb-4">
        Question {questionCount + 1} of {MAX_QUESTIONS}
      </div>
      <div className="folk-card grain p-6 md:p-8" key={currentSymptomIdx}>
        <h2 className="font-display text-2xl md:text-3xl font-bold text-[color:var(--terracotta)] leading-snug">
          {label}
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => handleAnswer(true)}
            className="py-5 px-4 rounded-2xl bg-[color:var(--turmeric)] text-[color:var(--terracotta)] font-display text-xl font-bold shadow-folk hover:scale-[1.02] active:scale-[0.98] transition-transform"
          >
            Yes
          </button>
          <button
            type="button"
            onClick={() => handleAnswer(false)}
            className="py-5 px-4 rounded-2xl border-2 border-[color:var(--turmeric)] bg-[color:var(--cream)] text-[color:var(--terracotta)] font-display text-xl font-bold hover:bg-[color:var(--turmeric)]/10 hover:scale-[1.02] active:scale-[0.98] transition-transform"
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
}

function ResultsCard({ results }: { results: NutrientResult[] }) {
  return (
    <div className="folk-card grain p-6 md:p-8 animate-[scale-in_0.4s_ease-out]">
      <div className="text-center">
        <div className="text-4xl">🦉</div>
        <h2 className="font-display text-2xl md:text-3xl font-bold text-[color:var(--terracotta)] mt-2">
          Your nutrient risk profile
        </h2>
        <p className="mt-2 text-sm text-[color:var(--terracotta)]/70">
          Top signal: <strong>{results[0].name}</strong>
        </p>
      </div>
      <ol className="mt-6 space-y-3">
        {results.map((r, i) => (
          <li
            key={r.name}
            className="flex items-center gap-3 p-4 rounded-2xl bg-[color:var(--cream)]/80 border border-[color:var(--turmeric)]/15"
          >
            <span className="font-display font-bold text-[color:var(--terracotta)]/50 w-6 shrink-0 text-lg">
              {i + 1}
            </span>
            <div className="flex-1 min-w-0">
              <div className="font-display font-bold text-[color:var(--terracotta)]">{r.name}</div>
              <div
                className="text-xs font-bold uppercase tracking-wider mt-0.5"
                style={{ color: riskColor(r.score) }}
              >
                {getRiskLabel(r.score)}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="font-display text-xl font-bold" style={{ color: riskColor(r.score) }}>
                {Math.round(r.score * 100)}%
              </div>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap gap-3 justify-center">
        <Link
          to="/dashboard"
          className="px-5 py-2 rounded-full bg-[color:var(--terracotta)] text-[color:var(--cream)] text-sm font-bold"
        >
          Back to Dashboard
        </Link>
        <Link
          to="/expert"
          className="px-5 py-2 rounded-full border border-[color:var(--turmeric)] text-[color:var(--terracotta)] text-sm font-bold"
        >
          Talk to an Expert
        </Link>
      </div>
    </div>
  );
}
