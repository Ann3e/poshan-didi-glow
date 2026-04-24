import { Link, useLocation } from "@tanstack/react-router";

const links = [
  { to: "/", label: "Home", icon: "🪷" },
  { to: "/dashboard", label: "Dashboard", icon: "🦚" },
  { to: "/resources", label: "Resources", icon: "🌾" },
  { to: "/akinator", label: "Akinator", icon: "🦉" },
  { to: "/chat", label: "Sakhi", icon: "🌸" },
  { to: "/expert", label: "Expert", icon: "🪔" },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[color:var(--cream)]/80 border-b border-[color:var(--turmeric)]/30">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <span className="w-9 h-9 rounded-full grid place-items-center bg-[color:var(--terracotta)] text-[color:var(--cream)] font-display font-bold text-lg shadow-folk">पो</span>
            <span className="font-display text-xl font-bold text-[color:var(--terracotta)] tracking-tight">Poshan</span>
            <span className="text-[color:var(--cycle-pink)] text-sm">🌸</span>
          </Link>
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
        </div>
      </header>

      <main className="flex-1">{children}</main>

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

      <footer className="hidden md:block border-t border-[color:var(--turmeric)]/20 py-6 text-center text-xs text-[color:var(--terracotta)]/60">
        Made with 🌼 for the women of India
      </footer>
    </div>
  );
}
