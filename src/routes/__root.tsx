import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import appCss from "../styles.css?url";
import { AppShell } from "@/components/AppShell";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="folk-card grain p-10 max-w-md text-center">
        <div className="text-6xl mb-3">🪷</div>
        <h1 className="font-display text-5xl font-bold text-[color:var(--terracotta)]">404</h1>
        <p className="mt-2 text-[color:var(--terracotta)]/70">This path hasn't been woven yet.</p>
        <Link to="/" className="mt-6 inline-block px-5 py-2 rounded-full bg-[color:var(--turmeric)] text-[color:var(--terracotta)] font-semibold shadow-folk">
          Go home
        </Link>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Poshan — Region-Aware Nutrition for Indian Women" },
      { name: "description", content: "Track 7 key nutrients, hydration, and wellness goals — rooted in regional Indian food wisdom." },
      { name: "author", content: "Poshan" },
      { property: "og:title", content: "Poshan — Nutrition Tracker for Indian Women" },
      { property: "og:description", content: "Region-aware nutrition tracking with folk-art soul." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;600&display=swap" },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
