import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { useProfile } from "@/store/profile";
import sakhi from "@/assets/sakhi-hero.png";

export const Route = createFileRoute("/chat")({ component: Chat });

type Msg = { role: "user" | "sakhi"; text: string };

const STARTERS = [
  "How are you feeling today?",
  "What should I eat for more iron?",
  "Tips for period pain?",
  "Check my nutrient status",
];

function reply(profile: { name: string; state: string; goals: string[] }, q: string): string {
  const lower = q.toLowerCase();
  const name = profile.name || "didi";
  if (lower.includes("iron")) return `${name}, for iron try palak, ragi, dates, or jaggery with a squeeze of nimbu — vitamin C helps absorption. In ${profile.state || "your region"} bajra rotis are a beautiful daily source. 🌱`;
  if (lower.includes("period") || lower.includes("cramp")) return `For period pain — sip warm ajwain water, eat sesame-jaggery (til-gud) ladoos, and rest your lower back with a warm bottle. Magnesium-rich bananas help too. 🌸`;
  if (lower.includes("vitamin d") || lower.includes("tired")) return `Tiredness often points to Vitamin D or B12. 10 min of morning sun + curd, paneer, mushrooms. If it persists, talk to an expert. ☀️`;
  if (lower.includes("nutrient") || lower.includes("status")) return `Your dashboard shows where you stand. Tap the rangoli petals — focus on the pink ones first. I'm here whenever you need me. 🪷`;
  if (lower.includes("feel")) return `I hear you, ${name}. Tell me more — sleep okay? Energy levels? Any cramps? We'll figure it out together.`;
  return `${name}, that's a good question. Eat colourful, eat local, and listen to your body. ${profile.goals[0] ? `Since you want to "${profile.goals[0]}", small daily habits beat big changes. 🌼` : "🌼"}`;
}

function Chat() {
  const profile = useProfile((s) => s.profile);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: "sakhi", text: `Namaste ${profile.name || "didi"} 🌸 I'm Sakhi. Ask me anything — about food, your cycle, energy, or your day.` },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);

  const send = (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setMsgs((m) => [...m, { role: "sakhi", text: reply(profile, text) }]);
      setTyping(false);
    }, 900);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col h-[calc(100vh-9rem)]">
      <header className="folk-card grain p-4 flex items-center gap-3">
        <img src={sakhi} alt="Sakhi" width={56} height={56} className="w-14 h-14 rounded-full object-cover border-2 border-[color:var(--turmeric)]" />
        <div>
          <h1 className="font-display text-xl font-bold text-[color:var(--terracotta)]">Poshan Sakhi 🌸</h1>
          <p className="text-xs text-[color:var(--forest)]">● Online · Hindi · English</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto py-4 space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-[fade-in_0.3s_ease-out]`}>
            <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl ${
              m.role === "user"
                ? "bg-[color:var(--turmeric)] text-[color:var(--terracotta)] rounded-br-sm"
                : "folk-card text-[color:var(--terracotta)] rounded-bl-sm"
            }`}>{m.text}</div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div className="folk-card px-4 py-2.5 rounded-2xl rounded-bl-sm flex items-center gap-1">
              <span className="text-lg animate-[flicker_1.4s_ease-in-out_infinite]">🪔</span>
              <span className="text-sm text-[color:var(--terracotta)]/70">Sakhi is thinking…</span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {STARTERS.map((s) => (
          <button key={s} onClick={() => send(s)} className="px-3 py-1.5 rounded-full bg-[color:var(--cream)] border border-[color:var(--turmeric)]/30 text-xs font-semibold text-[color:var(--terracotta)] whitespace-nowrap hover:bg-[color:var(--turmeric)]/10">
            {s}
          </button>
        ))}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="mt-2 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Sakhi anything…"
          className="flex-1 px-4 py-3 rounded-full bg-[color:var(--cream)] border border-[color:var(--turmeric)]/40 focus:outline-none focus:ring-4 focus:ring-[color:var(--turmeric)]/20"
        />
        <button type="submit" className="px-5 py-3 rounded-full bg-[color:var(--turmeric)] text-[color:var(--terracotta)] font-bold shadow-folk">Send</button>
      </form>
    </div>
  );
}
