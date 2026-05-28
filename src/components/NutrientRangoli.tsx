import { NUTRIENTS, type NutrientKey } from "@/lib/data";

type Props = {
  values: Record<NutrientKey, number>;
  size?: number;
  onSelect?: (key: NutrientKey) => void;
  selected?: NutrientKey | null;
};

export function NutrientRangoli({ values, size = 320, onSelect, selected }: Props) {
  const cx = size / 2;
  const cy = size / 2;
  const inner = size * 0.12;
  const outer = size * 0.42;
  const total = NUTRIENTS.length;

  const colorFor = (v: number) =>
    v < 40 ? "var(--cycle-pink)" : v < 70 ? "var(--turmeric)" : "var(--forest)";

  const overall = Math.round(
    Object.values(values).reduce((a, b) => a + b, 0) / total
  );

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-auto max-w-[260px] sm:max-w-sm mx-auto select-none">
      <defs>
        <radialGradient id="centerGrad">
          <stop offset="0%" stopColor="var(--cream)" />
          <stop offset="100%" stopColor="var(--turmeric)" stopOpacity="0.4" />
        </radialGradient>
      </defs>

      {NUTRIENTS.map((n, i) => {
        const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
        const v = values[n.key];
        const fillR = inner + ((outer - inner) * v) / 100;
        const px = cx + Math.cos(angle) * (outer + 18);
        const py = cy + Math.sin(angle) * (outer + 18);
        const isSel = selected === n.key;

        const a1 = angle - Math.PI / total;
        const a2 = angle + Math.PI / total;
        const x1 = cx + Math.cos(a1) * inner;
        const y1 = cy + Math.sin(a1) * inner;
        const x2 = cx + Math.cos(a2) * inner;
        const y2 = cy + Math.sin(a2) * inner;
        const x3 = cx + Math.cos(a2) * outer;
        const y3 = cy + Math.sin(a2) * outer;
        const x4 = cx + Math.cos(a1) * outer;
        const y4 = cy + Math.sin(a1) * outer;

        const fx3 = cx + Math.cos(a2) * fillR;
        const fy3 = cy + Math.sin(a2) * fillR;
        const fx4 = cx + Math.cos(a1) * fillR;
        const fy4 = cy + Math.sin(a1) * fillR;

        return (
          <g key={n.key} onClick={() => onSelect?.(n.key)} className="cursor-pointer">
            <path
              d={`M${x1},${y1} L${x2},${y2} A${outer},${outer} 0 0 1 ${x3},${y3} L${x4},${y4} A${outer},${outer} 0 0 0 ${x1},${y1} Z`}
              fill="var(--cream)"
              stroke={isSel ? "var(--terracotta)" : "var(--turmeric)"}
              strokeWidth={isSel ? 2.5 : 1.2}
              opacity={0.85}
            />
            <path
              d={`M${x1},${y1} L${x2},${y2} A${fillR},${fillR} 0 0 1 ${fx3},${fy3} L${fx4},${fy4} A${fillR},${fillR} 0 0 0 ${x1},${y1} Z`}
              fill={colorFor(v)}
              opacity={0.85}
            />
            <text
              x={px} y={py}
              textAnchor="middle" dominantBaseline="middle"
              className="font-display"
              fontSize={size * 0.04}
              fill="var(--terracotta)"
            >
              {n.emoji}
            </text>
          </g>
        );
      })}

      <circle cx={cx} cy={cy} r={inner} fill="url(#centerGrad)" stroke="var(--turmeric)" strokeWidth={1.5} />
      <text x={cx} y={cy - 4} textAnchor="middle" className="font-display font-bold" fontSize={size * 0.11} fill="var(--terracotta)">{overall}</text>
      <text x={cx} y={cy + size * 0.07} textAnchor="middle" fontSize={size * 0.035} fill="var(--terracotta)" opacity={0.7}>Poshan</text>
    </svg>
  );
}
