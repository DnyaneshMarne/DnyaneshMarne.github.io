import { useMemo } from 'react';

// Simple, original city silhouettes drawn in a 500x330 box (the window).
// Layers: .far (hazy, distant), .mid, .near. Colors come from CSS variables
// so day/night/fog can restyle them. Lit windows (.lit) only show at night.

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function towers(seed, { count, x0 = -10, x1 = 510, base = 330, minH, maxH, minW, maxW, spires = 0 }) {
  const r = rng(seed);
  const out = [];
  let x = x0;
  for (let i = 0; i < count && x < x1; i++) {
    const w = minW + r() * (maxW - minW);
    const h = minH + r() * (maxH - minH);
    const b = { x, y: base - h, w, h, spire: r() < spires ? 8 + r() * 22 : 0, wins: [] };
    for (let wy = b.y + 6; wy < base - 6; wy += 9) {
      for (let wx = x + 4; wx < x + w - 5; wx += 7) {
        if (r() < 0.35) b.wins.push([wx, wy]);
      }
    }
    out.push(b);
    x += w + r() * 6 - 1;
  }
  return out;
}

function Towers({ list, className }) {
  return (
    <g>
      <g className={className}>
        {list.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} />
            {b.spire > 0 && <rect x={b.x + b.w / 2 - 1} y={b.y - b.spire} width={2} height={b.spire} />}
          </g>
        ))}
      </g>
      <g className="lit">
        {list.flatMap((b, i) => b.wins.map(([x, y], j) => <rect key={`${i}-${j}`} x={x} y={y} width={3} height={4} />))}
      </g>
    </g>
  );
}

const Palm = ({ x, h, s = 1 }) => (
  <g className="near" transform={`translate(${x} 330) scale(${s})`}>
    <path d={`M-2 0 Q2 ${-h / 2} 1 ${-h} L3 ${-h} Q5 ${-h / 2} 2 0 Z`} />
    <g transform={`translate(2 ${-h})`} className="sway">
      <path d="M0 0 Q-14 -8 -26 2 Q-14 -4 0 2Z" />
      <path d="M0 0 Q14 -8 26 2 Q14 -4 0 2Z" />
      <path d="M0 0 Q-6 -14 -18 -16 Q-6 -8 0 1Z" />
      <path d="M0 0 Q6 -14 18 -16 Q6 -8 0 1Z" />
      <path d="M0 0 Q0 -14 -2 -20 Q2 -10 1 1Z" />
    </g>
  </g>
);

const Tree = ({ x, r, base = 330, cls = 'near' }) => (
  <g className={cls}>
    <rect x={x - 1.5} y={base - r * 1.2} width={3} height={r * 1.2} />
    <circle cx={x} cy={base - r * 1.5} r={r} />
    <circle cx={x - r * 0.6} cy={base - r * 1.1} r={r * 0.7} />
    <circle cx={x + r * 0.6} cy={base - r * 1.1} r={r * 0.7} />
  </g>
);

function Bay() {
  const low = useMemo(() => towers(11, { count: 30, minH: 18, maxH: 46, minW: 22, maxW: 48, base: 330 }), []);
  return (
    <>
      <path className="far" d="M0 250 Q60 205 130 228 T260 214 T390 224 T500 208 V330 H0Z" />
      <path className="mid" d="M0 286 Q90 262 180 276 T360 270 T500 280 V330 H0Z" />
      <Towers list={low} className="near" />
      <Palm x={60} h={70} />
      <Palm x={86} h={56} s={0.85} />
      <Palm x={410} h={78} />
      <Palm x={448} h={60} s={0.8} />
    </>
  );
}

function Metro() {
  const far = useMemo(() => towers(7, { count: 40, minH: 60, maxH: 170, minW: 16, maxW: 34, spires: 0.25 }), []);
  const near = useMemo(() => towers(23, { count: 24, minH: 40, maxH: 120, minW: 26, maxW: 50, spires: 0.1 }), []);
  return (
    <>
      <Towers list={far} className="far" />
      <Towers list={near} className="near" />
    </>
  );
}

function Greenville() {
  const mid = useMemo(() => towers(5, { count: 9, x0: 150, x1: 380, minH: 40, maxH: 110, minW: 20, maxW: 34, base: 300 }), []);
  return (
    <>
      <path className="far" d="M0 240 Q120 200 250 230 T500 220 V330 H0Z" />
      <Towers list={mid} className="mid" />
      <path className="mid" d="M0 300 H500 V330 H0Z" />
      {[20, 55, 95, 130, 400, 440, 480].map((x, i) => (
        <Tree key={x} x={x} r={14 + (i % 3) * 4} base={304} cls="mid" />
      ))}
      {/* curved pedestrian suspension bridge */}
      <g className="near">
        <path d="M70 318 Q250 286 430 318" fill="none" strokeWidth="4" className="stroke" />
        <rect x="236" y="250" width="4" height="62" />
        <path d="M238 250 L90 316 M238 250 L410 316 M238 250 L160 306 M238 250 L320 306" fill="none" strokeWidth="1" className="stroke" />
        <path d="M0 322 H500 V330 H0Z" />
      </g>
    </>
  );
}

function Pune() {
  const mid = useMemo(() => towers(17, { count: 26, minH: 30, maxH: 80, minW: 18, maxW: 36, base: 330 }), []);
  return (
    <>
      {/* flat-topped hill fort in the distance */}
      <path className="far" d="M0 250 L70 236 L120 200 L190 196 L240 226 L320 236 L380 214 L440 224 L500 230 V330 H0Z" />
      <path className="far stroke" d="M126 200 h4 v-6 h4 v6 h14 v-6 h4 v6 h14 v-6 h4 v6 h16 v-4 h4 v4" fill="none" strokeWidth="2" />
      <Towers list={mid} className="mid" />
      {/* temple spire */}
      <g className="near">
        <path d="M300 330 V276 Q300 262 312 252 Q318 232 320 220 Q322 232 328 252 Q340 262 340 276 V330Z" />
        <rect x="319" y="208" width="2" height="12" />
        <path d="M321 208 l10 4 l-10 4z" />
      </g>
      <Tree x={40} r={22} />
      <Tree x={100} r={16} />
      <Tree x={430} r={24} />
      <Palm x={480} h={64} s={0.9} />
    </>
  );
}

const VIEWS = { bay: Bay, metro: Metro, greenville: Greenville, pune: Pune };

export default function Skyline({ type }) {
  const View = VIEWS[type] || Metro;
  return (
    <svg className="skyline" viewBox="0 0 500 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <View />
    </svg>
  );
}
