import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { useProfile } from "@/store/profile";
import sakhi from "@/assets/sakhi-hero.png";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const onboarded = useProfile((s) => s.profile.onboarded);
  const name = useProfile((s) => s.profile.name);
  const navigate = useNavigate();

  if (onboarded) return <Navigate to="/dashboard" />;
  void name;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 md:py-16">
      <div className="grid md:grid-cols-2 gap-10 items-center">
        <div className="animate-[fade-in_0.5s_ease-out]">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[color:var(--cycle-pink)]/15 text-[color:var(--cycle-pink)] text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[color:var(--cycle-pink)] animate-pulse" />
            Built for the women of India
          </span>
          <h1 className="font-display text-5xl md:text-6xl font-extrabold text-[color:var(--terracotta)] leading-[1.05] mt-4">
            Poshan <span className="text-[color:var(--turmeric)]">🌸</span>
            <br />
            <span className="text-3xl md:text-4xl font-semibold text-[color:var(--terracotta)]/80">
              Your nutrition didi.
            </span>
          </h1>
          <p className="mt-5 text-[color:var(--terracotta)]/75 text-lg max-w-md">
            Track the 7 nutrients that matter most — through the lens of your region,
            your cycle, and the food your grandmother trusted.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {onboarded ? (
              <Link to="/dashboard" className="px-6 py-3 rounded-full bg-[color:var(--turmeric)] text-[color:var(--terracotta)] font-bold shadow-folk hover:scale-[1.02] transition-transform">
                Continue, {name || "didi"} →
              </Link>
            ) : (
              <button
                onClick={() => navigate({ to: "/onboarding" })}
                className="px-6 py-3 rounded-full bg-[color:var(--turmeric)] text-[color:var(--terracotta)] font-bold shadow-folk hover:scale-[1.02] transition-transform"
              >
                Begin your journey →
              </button>
            )}
            <Link to="/akinator" className="px-6 py-3 rounded-full border-2 border-[color:var(--terracotta)] text-[color:var(--terracotta)] font-bold hover:bg-[color:var(--terracotta)] hover:text-[color:var(--cream)] transition-colors">
              🦉 Symptom Akinator
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-3 max-w-md">
            {[
              { n: "7", l: "Nutrients tracked" },
              { n: "28", l: "States covered" },
              { n: "100%", l: "Locally rooted" },
            ].map((s) => (
              <div key={s.l} className="folk-card grain p-3 text-center">
                <div className="font-display text-2xl font-bold text-[color:var(--turmeric)]">{s.n}</div>
                <div className="text-[10px] uppercase tracking-wider text-[color:var(--terracotta)]/70 mt-1">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative animate-[scale-in_0.5s_ease-out]">
          <div className="absolute inset-0 bg-[color:var(--turmeric)]/20 rounded-full blur-3xl" />
          <img src={sakhi} alt="Poshan Sakhi" width={768} height={768} className="relative w-full max-w-md mx-auto drop-shadow-2xl" />
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 folk-card px-4 py-2 text-sm font-display font-semibold text-[color:var(--terracotta)] flex items-center gap-2">
            <span className="text-lg">🌼</span> Strong like sugarcane.
          </div>
        </div>
      </div>
    </div>
  );
}
