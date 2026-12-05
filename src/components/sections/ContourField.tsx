// The hero's living background: contour lines, like a map of a hillside forest, drifting slowly.
// Drawn once on the server; only CSS moves it. Turned off for people who prefer less motion.

type Center = { cx: number; cy: number; rings: number; start: number; step: number; seed: number };

const CENTERS: Center[] = [
  { cx: 1240, cy: 170, rings: 15, start: 56, step: 44, seed: 1.3 },
  { cx: 260, cy: 880, rings: 12, start: 64, step: 48, seed: 4.1 },
];

function ringPath({ cx, cy, start, step, seed }: Center, index: number): string {
  const radius = start + index * step;
  const points = 120;
  let d = "";
  for (let i = 0; i <= points; i++) {
    const t = (i / points) * Math.PI * 2;
    const wobble =
      1 +
      0.08 * Math.sin(3 * t + seed + index * 0.05) +
      0.045 * Math.sin(5 * t + seed * 1.7) +
      0.02 * Math.sin(9 * t + seed * 0.4 + index * 0.12);
    const x = cx + radius * wobble * 1.3 * Math.cos(t);
    const y = cy + radius * wobble * Math.sin(t);
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d}Z`;
}

export function ContourField() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 75% 15%, rgba(201,214,155,0.16), transparent 55%), radial-gradient(ellipse at 15% 95%, rgba(201,214,155,0.10), transparent 50%)",
        }}
      />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" fill="none">
        {CENTERS.map((center, centerIndex) => (
          <g
            key={centerIndex}
            className={`origin-center [transform-box:fill-box] ${centerIndex === 0 ? "animate-drift-slow" : "animate-drift-slower"}`}
            stroke="var(--cream-100)"
            strokeOpacity={0.11}
          >
            {Array.from({ length: center.rings }, (_, ringIndex) => (
              <path key={ringIndex} d={ringPath(center, ringIndex)} strokeWidth={1} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
        ))}
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-forest-900" />
    </div>
  );
}
