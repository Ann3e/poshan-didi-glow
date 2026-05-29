import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { AkinatorSymptomEngine } from "@/components/AkinatorSymptomEngine";
import { loadNutrientBaseline } from "@/lib/load-nutrient-baseline";
import { recordToScoresArray } from "@/lib/nutrient-scores";
import { useProfile } from "@/store/profile";
import ullu from "@/assets/gyaan-ullu.png";

export const Route = createFileRoute("/akinator")({ component: Akinator });

function Akinator() {
  const profile = useProfile((s) => s.profile);
  const logs = useProfile((s) => s.logs);
  const nutrition = useProfile((s) => s.nutrition) ?? { risk: null, source: null, updatedAt: null };
  const unlockBadge = useProfile((s) => s.unlockBadge);
  const setNutrientRisk = useProfile((s) => s.setNutrientRisk);
  const [started, setStarted] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);
  const [baselineScores, setBaselineScores] = useState<number[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBaseline = useCallback(async () => {
    setLoading(true);
    setError(null);
    setBaselineScores(null);

    try {
      if (nutrition.risk) {
        setBaselineScores(recordToScoresArray(nutrition.risk));
      } else {
        const result = await loadNutrientBaseline(profile, logs.nutrients);
        setBaselineScores(recordToScoresArray(result.risk));
        if (result.source === "baseline") {
          setNutrientRisk(recordToScoresArray(result.risk), "baseline");
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load baseline scores");
    } finally {
      setLoading(false);
    }
  }, [profile, logs.nutrients, nutrition.risk, setNutrientRisk]);

  useEffect(() => {
    if (started) loadBaseline();
  }, [started, sessionKey, loadBaseline]);

  const begin = () => {
    if (!profile.diet || !profile.state || !profile.district || !profile.area) {
      setError("Finish onboarding first (diet, state, district, and urban/rural).");
      return;
    }
    setStarted(true);
    setError(null);
  };

  const retake = () => {
    setSessionKey((k) => k + 1);
    setStarted(true);
  };

  if (!started) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 text-center">
        <img
          src={ullu}
          alt="Gyaan Ullu"
          width={256}
          height={256}
          className="w-48 mx-auto drop-shadow-xl animate-[scale-in_0.5s_ease-out]"
          loading="lazy"
        />
        <h1 className="font-display text-4xl font-bold text-[color:var(--terracotta)] mt-4">Gyaan Ullu 🦉</h1>
        <p className="mt-3 text-lg text-[color:var(--terracotta)]/80 max-w-md mx-auto">
          Tell me how you&apos;re feeling… I&apos;ll refine your dashboard scores in up to 8 smart questions.
        </p>
        {nutrition.risk && (
          <p className="mt-2 text-sm text-[color:var(--terracotta)]/60">
            Starting from your current baseline — results update on the dashboard when you finish.
          </p>
        )}
        {error && (
          <p className="mt-4 text-sm text-[color:var(--cycle-pink)] font-semibold max-w-md mx-auto">{error}</p>
        )}
        <button
          type="button"
          onClick={begin}
          className="mt-8 px-8 py-3 rounded-full bg-[color:var(--turmeric)] text-[color:var(--terracotta)] font-bold shadow-folk hover:scale-[1.03] transition-transform"
        >
          Begin the riddle →
        </button>
        <Link
          to="/dashboard"
          className="mt-4 inline-block text-sm font-semibold text-[color:var(--terracotta)]/70 hover:text-[color:var(--terracotta)]"
        >
          ← Back to dashboard
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="folk-card grain p-8 text-center">
          <div className="text-4xl animate-pulse">🦉</div>
          <p className="mt-3 font-display text-lg text-[color:var(--terracotta)]">Preparing your baseline…</p>
        </div>
      </div>
    );
  }

  if (!baselineScores) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="folk-card grain p-6 text-center">
          <p className="text-sm text-[color:var(--cycle-pink)] font-semibold">{error ?? "Could not load baseline."}</p>
          <button
            type="button"
            onClick={loadBaseline}
            className="mt-4 px-4 py-2 rounded-full bg-[color:var(--turmeric)] text-[color:var(--terracotta)] text-sm font-bold"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <AkinatorSymptomEngine
        key={sessionKey}
        baselineScores={baselineScores}
        onComplete={(finalScores) => {
          setNutrientRisk(finalScores, "akinator");
          unlockBadge("akinator");
        }}
      />
      <div className="mt-6 flex flex-wrap gap-3 justify-center">
        <Link
          to="/dashboard"
          className="px-5 py-2 rounded-full bg-[color:var(--terracotta)] text-[color:var(--cream)] text-sm font-bold"
        >
          View dashboard
        </Link>
        <button
          type="button"
          onClick={retake}
          className="text-sm font-semibold text-[color:var(--terracotta)]/60 hover:text-[color:var(--terracotta)] underline-offset-2 hover:underline"
        >
          Start over
        </button>
      </div>
    </div>
  );
}
