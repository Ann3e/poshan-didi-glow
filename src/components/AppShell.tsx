import { Link, useLocation } from "@tanstack/react-router";
import { useProfile } from "@/store/profile";
import logo from "@/assets/logo.png";

const authedLinks = [
  { to: "/dashboard", label: "Dashboard", icon: "🦚" },
  { to: "/resources", label: "Resources", icon: "🌾" },
  { to: "/akinator", label: "Akinator", icon: "🦉" },
  { to: "/chat", label: "Sakhi", icon: "🌸" },
  { to: "/expert", label: "Expert", icon: "🪔" },
  { to: "/profile", label: "Profile", icon: "👤" },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  const onboarded = useProfile((s) => s.profile.onboarded);
  const links = onboarded ? authedLinks : [];
  const homeTo = onboarded ? "/dashboard" : "/";

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[color:var(--cream)]/80 border-b border-[color:var(--turmeric)]/30">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2">
          <Link to={homeTo} className="flex items-center gap-2 group min-w-0">
            <img src={logo} alt="Poshan" width={36} height={36} className="w-8 h-8 sm:w-9 sm:h-9 object-contain" />
            <span className="font-display text-lg sm:text-xl font-bold text-[color:var(--terracotta)] tracking-tight truncate">Poshan</span>
            <span className="text-[color:var(--cycle-pink)] text-sm hidden sm:inline">🌸</span>
          </Link>
          {onboarded ? (
            <nav className="hidden md:flex items-center gap-1">
              {links.map((l) => {
                const active = loc.pathname === l.to;
                return (
                  <Link
                    key={l.to}
                    to={l.to}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                      active
                        ? "bg-[color:var(--turmeric)] text-[color:var(--terracotta)] shadow-folk"
                        : "text-[color:var(--terracotta)]/80 hover:bg-[color:var(--turmeric)]/15"
                    }`}
                  >
                    <span className="mr-1">{l.icon}</span>{l.label}
                  </Link>
                );
              })}
            </nav>
          ) : (
            <Link to="/onboarding" className="px-4 py-1.5 rounded-full bg-[color:var(--turmeric)] text-[color:var(--terracotta)] text-sm font-bold shadow-folk">
              Begin →
            </Link>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {onboarded && (
        <nav className="md:hidden sticky bottom-0 z-40 bg-[color:var(--cream)]/95 backdrop-blur border-t border-[color:var(--turmeric)]/30">
          <div className="grid grid-cols-6">
            {links.map((l) => {
              const active = loc.pathname === l.to;
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`flex flex-col items-center py-2 text-[10px] font-medium ${
                    active ? "text-[color:var(--turmeric)]" : "text-[color:var(--terracotta)]/70"
                  }`}
                >
                  <span className="text-lg leading-none">{l.icon}</span>
                  <span className="mt-0.5">{l.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      <footer className="hidden md:block border-t border-[color:var(--turmeric)]/20 py-6 text-center text-xs text-[color:var(--terracotta)]/60">
        Made with 🌼 for the women of India
      </footer>
    </div>
  );
}
