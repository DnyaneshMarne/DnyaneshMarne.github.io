// Light coming through the window: beams and window-shaped patches on the
// floor, with the mullion's shadow between them. The beam angle follows the
// sun across the day; strength follows the weather. Room coordinates (800x600).

const STRENGTH = { clear: 1, partly: 0.7, cloudy: 0.25, fog: 0.15, drizzle: 0.15, rain: 0.08, snow: 0.35, thunder: 0.05 };
const PANES = [
  [150, 396],
  [404, 650],
];

export default function Light({ kind, isDay, golden, localMin, sunrise, sunset }) {
  const moon = !isDay && (kind === 'clear' || kind === 'partly');
  const k = isDay ? STRENGTH[kind] ?? 0.5 : moon ? 0.35 : 0;
  if (k < 0.04) return null;

  // 0 at sunrise, 1 at sunset; morning light falls one way, evening the other
  const rise = sunrise ?? 360;
  const set = sunset ?? 1080;
  const tDay = Math.min(1, Math.max(0, ((localMin ?? 720) - rise) / Math.max(1, set - rise)));
  const dx = isDay ? (tDay - 0.5) * 2 * (golden ? 300 : 200) : 60;
  const spread = golden ? 1.55 : 1.35;

  const color = golden ? '#ffb070' : isDay ? '#fff6dc' : '#b8c8ff';
  const project = (x, s, shift) => 400 + (x - 400) * s + shift;

  return (
    <g className="light-layer" pointerEvents="none">
      <defs>
        <linearGradient id="beamFade" x1="0" y1="60" x2="0" y2="600" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity="0" />
          <stop offset="0.55" stopColor={color} stopOpacity={0.11 * k} />
          <stop offset="1" stopColor={color} stopOpacity={0.03 * k} />
        </linearGradient>
      </defs>
      {PANES.map(([x1, x2], i) => {
        const fl = [project(x1, 1.05, dx * 0.4), project(x2, 1.05, dx * 0.4), project(x2, spread, dx), project(x1, spread, dx)];
        return (
          <g key={i}>
            {/* beam volume from the pane to the floor */}
            <path className="beam" d={`M${x1} 390 L${x2} 390 L${fl[2]} 600 L${fl[3]} 600Z`} fill="url(#beamFade)" />
            {/* patch of light on the floor */}
            <path d={`M${fl[0]} 520 L${fl[1]} 520 L${fl[2]} 600 L${fl[3]} 600Z`} fill={color} opacity={0.3 * k} />
          </g>
        );
      })}
      {/* dust drifting in the light */}
      {isDay &&
        k > 0.5 &&
        Array.from({ length: 14 }, (_, i) => (
          <circle
            key={i}
            className="mote"
            cx={190 + ((i * 97) % 420) + dx * 0.5}
            cy={420 + ((i * 53) % 150)}
            r={i % 3 ? 1 : 1.5}
            fill="#ffffff"
            style={{ animationDelay: `${(i * 0.7) % 6}s` }}
          />
        ))}
    </g>
  );
}
