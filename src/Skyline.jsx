import { useMemo } from 'react';

// Original silhouettes of real landmarks, drawn in a 500x330 box (the window).
// Ground line sits at y=292 so the room's furniture doesn't hide the city.
// Layers: .far (hazy), .mid, .near, .water, .snow; .lit windows show at night.

const G = 292;

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function towers(seed, { count = 40, x0 = -10, x1 = 510, base = G, minH, maxH, minW, maxW, density = 0.35 }) {
  const r = rng(seed);
  const out = [];
  let x = x0;
  for (let i = 0; i < count && x < x1; i++) {
    const w = minW + r() * (maxW - minW);
    const h = minH + r() * (maxH - minH);
    const b = { x, y: base - h, w, h, wins: [] };
    for (let wy = b.y + 5; wy < base - 4; wy += 7) {
      for (let wx = x + 3; wx < x + w - 4; wx += 5) if (r() < density) b.wins.push([wx, wy]);
    }
    out.push(b);
    x += w + r() * 4 - 1;
  }
  return out;
}

function Towers({ list, className }) {
  return (
    <g>
      <g className={className}>
        {list.map((b, i) => (
          <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} />
        ))}
      </g>
      <g className="lit">
        {list.flatMap((b, i) => b.wins.map(([x, y], j) => <rect key={`${i}-${j}`} x={x} y={y} width={2.2} height={3} />))}
      </g>
    </g>
  );
}

// lit window grid for a hand-drawn building
function Lights({ x, y, w, h, seed = 1, step = 6 }) {
  const r = rng(seed);
  const out = [];
  for (let yy = y + 4; yy < y + h - 3; yy += step) for (let xx = x + 3; xx < x + w - 3; xx += step - 1) if (r() < 0.45) out.push([xx, yy]);
  return (
    <g className="lit">
      {out.map(([a, b], i) => (
        <rect key={i} x={a} y={b} width={2.2} height={3} />
      ))}
    </g>
  );
}

function Water({ y = G, shimmer = 10 }) {
  const r = rng(y * 7 + shimmer);
  return (
    <g>
      <rect className="water" x="0" y={y} width="500" height={330 - y} />
      <g className="shimmer">
        {Array.from({ length: shimmer }, (_, i) => (
          <rect key={i} x={r() * 480} y={y + 4 + r() * (330 - y - 8)} width={8 + r() * 22} height={1.2} style={{ animationDelay: `${(i % 5) * 0.7}s` }} />
        ))}
      </g>
    </g>
  );
}

const Palm = ({ x, h, base = G, s = 1 }) => (
  <g className="near" transform={`translate(${x} ${base}) scale(${s})`}>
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

const Tree = ({ x, r, base = G, cls = 'near' }) => (
  <g className={cls}>
    <rect x={x - 1.5} y={base - r * 1.2} width={3} height={r * 1.2} />
    <circle cx={x} cy={base - r * 1.5} r={r} />
    <circle cx={x - r * 0.65} cy={base - r * 1.05} r={r * 0.7} />
    <circle cx={x + r * 0.65} cy={base - r * 1.05} r={r * 0.7} />
  </g>
);


// Landmark lighting, shown at night (opacity follows --lit). Colours change
// for holidays the way the real towers do.
const TOWER_COLORS = {
  christmas: ['#ff3b3b', '#3bd16f', '#ff3b3b'],
  newyear: ['#ffd56b', '#ffffff', '#ffd56b'],
  july4: ['#ff4040', '#ffffff', '#4a7dff'],
  halloween: ['#ff8a1f', '#a855f7', '#ff8a1f'],
  thanksgiving: ['#ff8a1f', '#ffc94a', '#c2410c'],
  diwali: ['#ff9a2e', '#ffd56b', '#ff9a2e'],
  independence: ['#ff9933', '#ffffff', '#21a038'],
  default: ['#fff4d6', '#ffffff', '#fff4d6'],
};

// red aviation light on top of tall structures
const Beacon = ({ x, y, delay = 0 }) => <circle className="beacon" cx={x} cy={y} r="1.6" style={{ animationDelay: `${delay}s` }} />;

// moving lights along a road or deck (SMIL, so it needs no CSS)
function Cars({ d, n = 4, dur = 14, color = '#fff1c4', reverse = false }) {
  return (
    <g className="cars">
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} r="1.1" fill={color}>
          <animateMotion dur={`${dur}s`} begin={`${(-dur * i) / n}s`} repeatCount="indefinite" path={d} keyPoints={reverse ? '1;0' : '0;1'} keyTimes="0;1" calcMode="linear" />
        </circle>
      ))}
    </g>
  );
}

function Boat({ y, dur = 70, delay = 0, ferry = false }) {
  return (
    <g className="boat" style={{ animationDuration: `${dur}s`, animationDelay: `${-delay}s` }}>
      {ferry ? (
        <g transform={`translate(0 ${y})`}>
          <path className="boat-hull" d="M0 0 H34 L30 5 H4Z" />
          <rect className="boat-hull" x="6" y="-5" width="22" height="5" />
          <rect className="boat-cabin" x="10" y="-9" width="14" height="4" />
          <g className="lit">
            {[8, 13, 18, 23].map((x) => <rect key={x} x={x} y="-4" width="2.5" height="2" />)}
          </g>
        </g>
      ) : (
        <g transform={`translate(0 ${y})`}>
          <path className="boat-hull" d="M0 0 H18 L15 4 H3Z" />
          <path className="boat-sail" d="M9 -1 V-20 L18 -2Z" />
          <path className="boat-sail" d="M8 -1 V-15 L2 -2Z" />
          <circle className="lit-dot" cx="9" cy="-20" r="0.9" />
        </g>
      )}
    </g>
  );
}

/* ---------- Seattle: Space Needle, Mt Rainier, downtown, Elliott Bay ---------- */
function Seattle() {
  const downtown = useMemo(() => towers(31, { x0: 150, x1: 330, minH: 50, maxH: 120, minW: 14, maxW: 26 }), []);
  return (
    <>
      <path className="far" d="M260 292 L350 178 Q366 160 380 158 Q394 158 408 174 L500 262 V292Z" />
      <path className="snow" d="M350 178 Q366 160 380 158 Q394 158 408 174 L398 182 L388 175 L380 186 L370 176 L360 186Z" />
      <Towers list={downtown} className="mid" />
      {/* Columbia Center, stepped */}
      <g className="near">
        <path d="M232 292 V120 H244 V108 H256 V120 H262 V292Z" />
      </g>
      <Lights x={232} y={120} w={30} h={170} seed={4} />
      {/* Space Needle */}
      <g className="near">
        <path d="M80 292 L89 205 L88 146 H96 L95 205 L104 292 H98 L92 208 L86 292Z" />
        <path d="M84 222 H100 V225 H84Z" />
        <path d="M58 140 H126 L114 150 H70Z" />
        <path d="M70 140 L76 130 H108 L114 140Z" />
        <path d="M80 130 L92 118 L104 130Z" />
        <rect x="91" y="88" width="2" height="30" />
      </g>
      <g className="lit">
        {[64, 72, 80, 88, 96, 104, 112].map((x) => (
          <rect key={x} x={x} y="143" width="4" height="3" />
        ))}
      </g>
      {/* night: the halo under the saucer, the crown of Columbia Center, beacons */}
      <g className="glow">
        <path d="M70 150.5 H114" stroke="var(--c1)" strokeWidth="2.4" />
        <path d="M76 130 H108" stroke="var(--c2)" strokeWidth="1.4" />
        <path d="M89 205 L88 152 M95 205 L96 152" stroke="var(--c1)" strokeWidth="0.8" opacity="0.6" />
        <rect x="244" y="108" width="12" height="12" fill="var(--c3)" opacity="0.8" />
      </g>
      <g className="glow-halo">
        <ellipse cx="92" cy="146" rx="42" ry="12" fill="var(--c1)" />
      </g>
      <Beacon x={92} y={88} />
      <Beacon x={250} y={107} delay={0.7} />
      <Water y={292} />
      <Boat y={310} dur={90} ferry />
    </>
  );
}

/* ---------- New York: Empire State, Chrysler, One WTC, Hudson ---------- */
function NewYork() {
  const far = useMemo(() => towers(7, { minH: 40, maxH: 110, minW: 12, maxW: 24, density: 0.4 }), []);
  const near = useMemo(() => towers(23, { minH: 25, maxH: 70, minW: 18, maxW: 34, density: 0.3 }), []);
  return (
    <>
      <Towers list={far} className="far" />
      {/* Empire State Building */}
      <g className="mid">
        <path d="M120 292 V196 H128 V168 H136 V136 H141 V118 H149 V136 H154 V168 H162 V196 H170 V292Z" />
        <path d="M143 118 L145 100 L147 118Z" />
        <rect x="144.3" y="70" width="1.4" height="32" />
      </g>
      <Lights x={122} y={196} w={46} h={94} seed={11} />
      {/* Chrysler Building */}
      <g className="mid">
        <path d="M228 292 V168 H254 V292Z" />
        <path d="M228 170 Q241 126 254 170Z" />
        <path d="M239 132 L241 92 L243 132Z" />
      </g>
      <g className="lit">
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${232 + i * 3} ${164 - i * 9} L241 ${150 - i * 9} L${250 - i * 3} ${164 - i * 9}`} fill="none" strokeWidth="1.2" className="lit-stroke" />
        ))}
      </g>
      <Lights x={230} y={176} w={22} h={114} seed={5} />
      {/* One World Trade Center */}
      <g className="mid">
        <path d="M372 292 L380 118 L384 104 H400 L404 118 L412 292Z" />
        <rect x="391" y="56" width="2" height="48" />
      </g>
      <Lights x={380} y={120} w={24} h={168} seed={9} />
      {/* night: the Empire State's coloured crown, Chrysler's lit arches, One WTC's spire */}
      <g className="glow-halo">
        <ellipse cx="145" cy="138" rx="22" ry="38" fill="var(--c1)" />
        <ellipse cx="392" cy="80" rx="6" ry="28" fill="#ffffff" />
      </g>
      <g className="glow">
        <rect x="136" y="137" width="18" height="31" fill="var(--c1)" />
        <rect x="128" y="168" width="34" height="6" fill="var(--c1)" opacity="0.55" />
        <rect x="141" y="119" width="8" height="17" fill="var(--c2)" />
        <path d="M143 118 L145 100 L147 118Z" fill="var(--c3)" />
        <rect x="144.3" y="76" width="1.4" height="24" fill="#ffffff" opacity="0.7" />
        <path d="M229 170 Q241 128 253 170Z" fill="#fff6dc" opacity="0.35" />
        <path d="M239 132 L241 92 L243 132Z" fill="#ffffff" opacity="0.8" />
        <rect x="391" y="56" width="2" height="48" fill="#ffffff" />
        <rect x="384" y="104" width="16" height="3" fill="#dbe8ff" opacity="0.8" />
      </g>
      <Beacon x={145} y={70} />
      <Beacon x={392} y={55} delay={0.5} />
      <Towers list={near} className="near" />
      <Water y={300} shimmer={8} />
      <Boat y={316} dur={80} delay={30} />
    </>
  );
}

/* ---------- Pune: Shaniwar Wada gate, Parvati hill temple, Sinhagad ----------
   The monitor covers roughly x 114..386 below y 238, so the landmarks sit
   to the left (Shaniwar Wada), right (Parvati) and up top (Sinhagad). */
function Pune({ uid, holiday }) {
  const tri = holiday === 'independence';
  const mid = useMemo(() => towers(17, { x0: 110, x1: 390, minH: 20, maxH: 55, minW: 16, maxW: 30, density: 0.3 }), []);
  return (
    <>
      {/* Sinhagad: flat-topped fort hill across the back */}
      <path className="far" d="M60 292 L120 214 L160 178 L250 172 L290 200 L340 216 L380 292Z" />
      <path className="far stroke" d="M168 178 h4 v-5 h4 v5 h14 v-5 h4 v5 h14 v-5 h4 v5 h14 v-5 h4 v5 h14 v-4 h4 v4" fill="none" strokeWidth="2" />
      <Towers list={mid} className="mid" />
      {/* Parvati hill with its temple, on the right */}
      <path className="mid" d="M360 292 L410 200 Q440 182 470 200 L520 292Z" />
      <g className="near">
        <rect x="424" y="176" width="34" height="18" />
        <path d="M432 176 Q441 150 450 176Z" />
        <path d="M424 178 Q429 166 434 178Z M448 178 Q453 166 458 178Z" />
        <rect x="440.4" y="140" width="1.2" height="14" />
        <path d="M441.6 140 l8 3 l-8 3z" />
      </g>
      {/* Shaniwar Wada: bastions and the big Dilli Darwaza gate, on the left */}
      <g className="near">
        <path d="M0 292 V232 h5 v-5 h5 v5 h5 v-5 h5 v5 H112 V292Z" />
        <path d="M0 292 V214 Q12 200 24 214 V292Z" />
        <path d="M88 292 V214 Q100 200 112 214 V292Z" />
        <path fillRule="evenodd" d="M30 292 V182 H82 V292Z M44 292 V236 Q56 212 68 236 V292Z" />
        <path d="M27 182 h58 v-5 h-58Z" />
        <path d="M34 177 Q38 168 42 177Z M52 177 Q56 166 60 177Z M70 177 Q74 168 78 177Z" />
      </g>
      <g className="lit">
        <rect x="38" y="196" width="4" height="6" />
        <rect x="54" y="196" width="4" height="6" />
        <rect x="70" y="196" width="4" height="6" />
      </g>
      {/* night: Shaniwar Wada floodlit from below (tricolour on national days), Parvati outlined in lights */}
      <defs>
        <linearGradient id={`flood-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={tri ? '#21a038' : '#ffb347'} stopOpacity="0.55" />
          <stop offset="0.5" stopColor={tri ? '#ffffff' : '#ffcf7a'} stopOpacity="0.3" />
          <stop offset="1" stopColor={tri ? '#ff9933' : '#ffcf7a'} stopOpacity={tri ? 0.45 : 0.08} />
        </linearGradient>
      </defs>
      <g className="glow" fill={`url(#flood-${uid})`}>
        <path fillRule="evenodd" d="M30 292 V182 H82 V292Z M44 292 V236 Q56 212 68 236 V292Z" />
        <path d="M0 292 V214 Q12 200 24 214 V292Z M88 292 V214 Q100 200 112 214 V292Z" />
      </g>
      <g className="glow">
        {[[424, 176], [430, 170], [436, 160], [441, 152], [446, 160], [452, 170], [458, 176], [458, 185], [458, 194], [424, 185], [424, 194]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" fill="#ffd56b" />
        ))}
      </g>
      <Palm x={128} h={56} s={0.85} />
      <Palm x={492} h={58} s={0.8} />
      <path className="near" d="M0 292 H500 V330 H0Z" />
    </>
  );
}

/* ---------- Clemson: Tillman Hall, Blue Ridge, Lake Hartwell, stadium lights ---------- */
function Clemson() {
  return (
    <>
      <path className="far" d="M0 220 Q60 180 120 206 Q180 176 250 200 Q320 170 390 198 Q450 180 500 196 V292 H0Z" />
      <path className="mid" d="M0 246 Q80 222 160 240 T330 236 T500 240 V292 H0Z" />
      {/* stadium light towers */}
      <g className="near">
        <rect x="400" y="170" width="3" height="122" />
        <rect x="390" y="160" width="24" height="12" />
        <rect x="452" y="180" width="3" height="112" />
        <rect x="442" y="170" width="24" height="12" />
        <path d="M380 292 Q430 262 490 292Z" />
      </g>
      <g className="lit lamps">
        <rect x="392" y="162" width="20" height="8" />
        <rect x="444" y="172" width="20" height="8" />
      </g>
      {/* Tillman Hall with its clock tower */}
      <g className="near">
        <path d="M130 292 V236 L160 220 L190 236 H220 V160 H250 V236 H280 L310 220 L340 236 V292Z" />
        <path d="M216 160 L235 112 L254 160Z" />
        <rect x="234" y="96" width="2" height="18" />
        <path d="M236 96 L246 99 L236 102Z" className="orange" />
      </g>
      {/* night: Tillman Hall's tower glows orange */}
      <g className="glow-halo">
        <ellipse cx="235" cy="150" rx="30" ry="52" fill="#f56600" />
      </g>
      <g className="glow">
        <path d="M216 160 L235 112 L254 160Z" fill="#f56600" opacity="0.85" />
        <rect x="220" y="160" width="30" height="76" fill="#f56600" opacity="0.45" />
      </g>
      <circle className="clock" cx="235" cy="180" r="7" />
      <Beacon x={235} y={96} />
      <Lights x={132} y={240} w={86} h={50} seed={3} step={8} />
      <Lights x={252} y={240} w={86} h={50} seed={8} step={8} />
      <Tree x={60} r={22} />
      <Tree x={100} r={15} />
      <Tree x={360} r={18} />
      <Water y={296} shimmer={9} />
      <Boat y={318} dur={110} delay={20} />
    </>
  );
}

/* ---------- Greenville: Liberty Bridge, Reedy River falls, Paris Mountain ---------- */
function Greenville() {
  const mid = useMemo(() => towers(5, { x0: 140, x1: 380, minH: 40, maxH: 120, minW: 18, maxW: 30 }), []);
  return (
    <>
      <path className="far" d="M0 216 Q110 170 230 196 Q330 214 500 200 V292 H0Z" />
      <g className="far">
        <rect x="120" y="168" width="1.5" height="22" />
        <rect x="150" y="172" width="1.5" height="18" />
      </g>
      <Towers list={mid} className="mid" />
      {[20, 56, 96, 404, 444, 484].map((x, i) => (
        <Tree key={x} x={x} r={16 + (i % 3) * 5} cls="mid" />
      ))}
      <g className="near">
        <path d="M40 300 Q250 250 460 300" fill="none" strokeWidth="5" className="stroke" />
        <path d="M232 292 L262 176 L268 178 L242 292Z" />
        <path d="M265 178 L80 292 M265 178 L130 282 M265 178 L180 272 M265 178 L330 270 M265 178 L390 282 M265 178 L430 292" fill="none" strokeWidth="1.1" className="stroke" />
        <path d="M0 300 H500 V330 H0Z" />
      </g>
      {/* night: Liberty Bridge's deck lights and lit mast */}
      <g className="glow">
        {Array.from({ length: 23 }, (_, i) => {
          const t = (i + 1) / 24;
          const x = (1 - t) * (1 - t) * 40 + 2 * (1 - t) * t * 250 + t * t * 460;
          const y = (1 - t) * (1 - t) * 300 + 2 * (1 - t) * t * 250 + t * t * 300 - 3;
          return <circle key={i} cx={x} cy={y} r="1.1" fill="#fff4d6" />;
        })}
        <path d="M233 290 L262 178" stroke="#dbe8ff" strokeWidth="1.2" />
      </g>
      <Beacon x={265} y={175} />
      <g className="falls">
        {[200, 214, 228, 290, 304].map((x, i) => (
          <rect key={x} x={x} y="303" width="3" height="27" style={{ animationDelay: `${i * 0.3}s` }} />
        ))}
      </g>
    </>
  );
}

/* ---------- East Palo Alto: Hoover Tower, Dumbarton Bridge, bay, hills ---------- */
function Bay() {
  const low = useMemo(() => towers(11, { x0: 150, x1: 500, minH: 16, maxH: 36, minW: 22, maxW: 44, density: 0.3 }), []);
  return (
    <>
      <path className="far" d="M0 214 Q70 180 150 200 T300 190 T420 200 T500 186 V292 H0Z" />
      {/* Hoover Tower */}
      <g className="mid">
        <rect x="88" y="152" width="22" height="140" />
        <rect x="84" y="144" width="30" height="8" />
        <rect x="90" y="122" width="18" height="22" />
        <path d="M88 124 Q99 100 110 124Z" />
        <rect x="98.3" y="94" width="1.4" height="10" />
      </g>
      <g className="lit">
        <rect x="93" y="128" width="3" height="10" />
        <rect x="102" y="128" width="3" height="10" />
      </g>
      <Towers list={low} className="mid" />
      <Palm x={46} h={74} />
      <Palm x={140} h={60} s={0.85} />
      <Palm x={470} h={70} s={0.9} />
      {/* night: Hoover Tower's lit carillon */}
      <g className="glow-halo">
        <ellipse cx="99" cy="126" rx="18" ry="22" fill="var(--c1)" />
      </g>
      <g className="glow">
        <rect x="90" y="122" width="18" height="22" fill="var(--c1)" opacity="0.7" />
        <path d="M88 124 Q99 100 110 124Z" fill="#ff6b4a" opacity="0.6" />
      </g>
      <Beacon x={99} y={94} />
      <Water y={292} shimmer={8} />
      {/* Dumbarton Bridge across the bay */}
      <g className="near">
        <path d="M0 304 H170 Q250 288 330 304 H500 V307 H330 Q250 291 170 307 H0Z" />
        {Array.from({ length: 21 }, (_, i) => (
          <rect key={i} x={i * 25 + 4} y={i > 6 && i < 13 ? 298 : 306} width="2" height={i > 6 && i < 13 ? 24 : 16} />
        ))}
      </g>
      <g className="glow">
        {Array.from({ length: 25 }, (_, i) => {
          const x = i * 21 + 2;
          const y = x > 170 && x < 330 ? 304 - 16 * Math.sin((Math.PI * (x - 170)) / 160) : 304;
          return <circle key={i} cx={x} cy={y - 1.5} r="0.9" fill="#ffe7a8" />;
        })}
      </g>
      <Cars d="M-10 303 H170 Q250 287 330 303 H510" n={4} dur={16} />
      <Cars d="M-10 305 H170 Q250 289 330 305 H510" n={3} dur={19} color="#ff6b6b" reverse />
    </>
  );
}

const VIEWS = { seattle: Seattle, nyc: NewYork, pune: Pune, clemson: Clemson, greenville: Greenville, bay: Bay };

export default function Skyline({ type, leaving = false, holiday = null }) {
  const View = VIEWS[type] || NewYork;
  const [c1, c2, c3] = TOWER_COLORS[holiday] || TOWER_COLORS.default;
  return (
    <svg
      className={`skyline${leaving ? ' leaving' : ''}`}
      viewBox="0 0 500 330"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      style={{ '--c1': c1, '--c2': c2, '--c3': c3 }}
    >
      <View uid={`${type}${leaving ? '-old' : ''}`} holiday={holiday} />
    </svg>
  );
}
