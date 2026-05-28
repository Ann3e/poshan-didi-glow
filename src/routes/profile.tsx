import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { useProfile } from "@/store/profile";

export const Route = createFileRoute("/profile")({ component: ProfilePage });

function ProfilePage() {
  const navigate = useNavigate();
  const profile = useProfile((s) => s.profile);
  const logs = useProfile((s) => s.logs);
  const reset = useProfile((s) => s.reset);

  if (!profile.onboarded) return <Navigate to="/" />;

  const logout = () => {
    reset();
    navigate({ to: "/" });
  };

  const info: Array<[string, string]> = [
    ["Name", profile.name || "—"],
    ["Age", `${profile.age}`],
    ["Height", `${profile.height} cm`],
    ["Weight", `${profile.weight} kg`],
    ["Diet", profile.diet || "—"],
    ["State", profile.state || "—"],
    ["District", profile.district || "—"],
    ["Area", profile.area || "—"],
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 md:py-10">
      <header className="mb-6 text-center">
        <div className="mx-auto w-20 h-20 rounded-full bg-[color:var(--turmeric)] grid place-items-center font-display text-3xl font-bold text-[color:var(--terracotta)] shadow-folk">
          {(profile.name?.[0] || "🌸").toUpperCase()}
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[color:var(--terracotta)] mt-3">
          {profile.name || "Didi"}
        </h1>
        <p className="text-[color:var(--terracotta)]/70 text-sm">Member since {new Date(profile.startDate).toLocaleDateString()}</p>
      </header>

      <section className="folk-card grain p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold text-[color:var(--terracotta)] mb-3">Your details</h2>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          {info.map(([k, v]) => (
            <div key={k} className="bg-[color:var(--cream)] rounded-xl p-3">
              <dt className="text-[10px] uppercase tracking-wider text-[color:var(--terracotta)]/60 font-bold">{k}</dt>
              <dd className="font-display font-semibold text-[color:var(--terracotta)] mt-0.5 break-words">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="folk-card grain p-5 sm:p-6 mt-4">
        <h2 className="font-display text-lg font-bold text-[color:var(--terracotta)] mb-3">Your journey</h2>
        <div className="flex flex-wrap gap-3 text-sm">
          <Stat label="Water streak" value={`${logs.waterStreak} days`} />
          <Stat label="Foods logged" value={`${logs.loggedFoods.length}`} />
          <Stat label="Badges earned" value={`${logs.badges.length}`} />
        </div>
      </section>

      <div className="mt-6 flex justify-center">
        <button
          onClick={logout}
          className="px-6 py-3 rounded-full bg-[color:var(--terracotta)] text-[color:var(--cream)] font-bold shadow-folk hover:scale-[1.02] transition-transform"
        >
          🚪 Log out
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex-1 min-w-[100px] bg-[color:var(--cream)] rounded-xl p-3 text-center">
      <div className="font-display text-xl font-bold text-[color:var(--turmeric)]">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-[color:var(--terracotta)]/60 mt-0.5">{label}</div>
    </div>
  );
}
