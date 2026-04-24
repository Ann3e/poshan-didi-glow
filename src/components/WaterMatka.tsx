type Props = { current: number; target?: number; onAdd: () => void };

export function WaterMatka({ current, target = 8, onAdd }: Props) {
  const pct = Math.min(100, (current / target) * 100);
  return (
    <button
      onClick={onAdd}
      className="relative w-40 h-44 mx-auto group active:scale-95 transition-transform"
      aria-label="Add a glass of water"
    >
      <svg viewBox="0 0 200 220" className="w-full h-full overflow-visible">
        <defs>
          <clipPath id="potClip">
            <path d="M50,70 Q40,60 60,55 L140,55 Q160,60 150,70 Q180,110 170,170 Q160,210 100,210 Q40,210 30,170 Q20,110 50,70 Z" />
          </clipPath>
        </defs>
        {/* water */}
        <g clipPath="url(#potClip)">
          <rect x="0" y={220 - (160 * pct) / 100} width="200" height="220" fill="var(--turmeric)" opacity="0.6">
            <animate attributeName="y" values={`${220 - (160 * pct) / 100};${218 - (160 * pct) / 100};${220 - (160 * pct) / 100}`} dur="2.5s" repeatCount="indefinite" />
          </rect>
          <rect x="0" y={224 - (160 * pct) / 100} width="200" height="220" fill="var(--forest)" opacity="0.5" />
        </g>
        {/* pot outline */}
        <path d="M50,70 Q40,60 60,55 L140,55 Q160,60 150,70 Q180,110 170,170 Q160,210 100,210 Q40,210 30,170 Q20,110 50,70 Z"
          fill="none" stroke="var(--terracotta)" strokeWidth="3" />
        {/* decorative bands */}
        <path d="M40,90 Q100,100 160,90" stroke="var(--turmeric)" strokeWidth="2" fill="none" />
        <circle cx="70" cy="120" r="3" fill="var(--cycle-pink)" />
        <circle cx="100" cy="115" r="3" fill="var(--cycle-pink)" />
        <circle cx="130" cy="120" r="3" fill="var(--cycle-pink)" />
        {/* rim */}
        <ellipse cx="100" cy="55" rx="45" ry="6" fill="var(--terracotta)" />
      </svg>
      <div className="absolute inset-x-0 bottom-1 text-center font-display font-bold text-[color:var(--cream)] text-lg drop-shadow">
        {current}/{target}
      </div>
      <span className="absolute -top-2 -right-2 text-2xl opacity-0 group-active:opacity-100 group-active:animate-[ripple_0.6s_ease-out]">💧</span>
    </button>
  );
}
