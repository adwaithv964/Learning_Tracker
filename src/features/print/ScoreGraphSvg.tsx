export function ScoreGraphSvg({
  dayNums,
  scorePoints,
}: {
  dayNums: readonly number[];
  scorePoints: readonly { day: number; score: number }[];
}) {
  return (
    <div className="flex gap-4 items-start">
      <div className="w-32 shrink-0 space-y-1">
        <p className="text-sm font-semibold">Score Graph</p>
        <p className="text-[10px] text-gray-600">1. Count ticks</p>
        <p className="text-[10px] text-gray-600">2. Dot at that level</p>
        <p className="text-[10px] text-gray-600">3. Join the dots</p>
      </div>
      <div className="flex-1">
        <svg viewBox="0 0 640 165" className="w-full border border-black bg-white">
          {Array.from({ length: 11 }, (_, level) => {
            const y = 10 + (10 - level) * 13;
            return (
              <g key={level}>
                <text x="6" y={y + 3} fontSize="8" fill="#1A1A1A">
                  {level}
                </text>
                <line x1="22" y1={y} x2="632" y2={y} stroke="#D4D4D0" strokeWidth="0.6" />
              </g>
            );
          })}
          {dayNums.map((d, i) => {
            const x = 22 + i * (610 / 31) + 9.5;
            return (
              <g key={d}>
                <line x1={x} y1="10" x2={x} y2="140" stroke="#E4E4E0" strokeWidth="0.5" />
                <text x={x} y="156" fontSize="7.5" textAnchor="middle" fill="#1A1A1A">
                  {d}
                </text>
              </g>
            );
          })}
          {scorePoints.length > 1 ? (
            <polyline
              fill="none"
              stroke="#0F766E"
              strokeWidth="1.8"
              points={scorePoints
                .map((p) => `${22 + (p.day - 1) * (610 / 31) + 9.5},${10 + (10 - p.score) * 13}`)
                .join(' ')}
            />
          ) : null}
          {scorePoints.map((p) => (
            <circle
              key={p.day}
              cx={22 + (p.day - 1) * (610 / 31) + 9.5}
              cy={10 + (10 - p.score) * 13}
              r="2.8"
              fill="#0F766E"
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
