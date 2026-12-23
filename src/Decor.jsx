// Location-specific holiday decorations.
// getHoliday() picks a holiday from a city's local date and region.
// <RoomDecor> draws on the window frame, sill and wall (room coordinates, 800x600).
// <SkyDecor> draws outside the window (window coordinates, 500x330).

// Lunar-calendar festivals move every year; extend this table as needed.
const IN_DATES = {
  diwali: ['2025-10-20', '2026-11-08', '2027-10-29', '2028-10-17', '2029-11-05'],
  holi: ['2026-03-04', '2027-03-22', '2028-03-11', '2029-03-01'],
  ganesh: ['2025-08-27', '2026-09-14', '2027-09-04', '2028-08-23', '2029-09-11'],
};

const dayNum = (y, m, d) => Date.UTC(y, m - 1, d) / 86400000;
const near = (list, y, m, d, before, after) =>
  list.some((iso) => {
    const [yy, mm, dd] = iso.split('-').map(Number);
    const diff = dayNum(y, m, d) - dayNum(yy, mm, dd);
    return diff >= -before && diff <= after;
  });

function thanksgiving(y) {
  const first = new Date(Date.UTC(y, 10, 1)).getUTCDay(); // Nov 1 weekday
  return 1 + ((4 - first + 7) % 7) + 21; // 4th Thursday
}

export function getHoliday({ y, m, d }, region = 'us') {
  if ((m === 12 && d === 31) || (m === 1 && d === 1)) return 'newyear';
  if (region === 'in') {
    if (near(IN_DATES.diwali, y, m, d, 2, 2)) return 'diwali';
    if (near(IN_DATES.holi, y, m, d, 1, 0)) return 'holi';
    if (near(IN_DATES.ganesh, y, m, d, 0, 10)) return 'ganesh';
    if (m === 1 && d >= 13 && d <= 15) return 'sankranti';
    if (m === 8 && d >= 14 && d <= 16) return 'independence';
    if (m === 12 && d >= 20) return 'christmas-in';
    return null;
  }
  if (m === 12) return 'christmas';
  if (m === 10 && d >= 24) return 'halloween';
  if (m === 11) {
    const t = thanksgiving(y);
    if (d >= t - 1 && d <= t + 3) return 'thanksgiving';
  }
  if (m === 7 && d >= 3 && d <= 5) return 'july4';
  return null;
}

export const HOLIDAYS = ['christmas', 'christmas-in', 'newyear', 'halloween', 'thanksgiving', 'july4', 'diwali', 'holi', 'ganesh', 'sankranti', 'independence'];

/* ---------------- room decorations ---------------- */
// Room coordinates: window opening x 150..650, y 60..390; sill top y 392;
// desk (scaled) spans about x 168..632; floor from y 520.

function sagPoints(step = 24, sag = 14) {
  const pts = [];
  for (let x = 156; x <= 644; x += step) {
    const seg = (x - 150) % 250;
    pts.push([x, 60 + sag * Math.sin((Math.PI * seg) / 250)]);
  }
  return pts;
}
const sagPath = (sag = 14) => `M150 60 Q275 ${60 + sag * 2} 400 60 Q525 ${60 + sag * 2} 650 60`;

function StringLights({ colors, sides = true, sag = 14 }) {
  const top = sagPoints(22, sag);
  const side = [];
  if (sides) for (let y = 84; y < 384; y += 26) side.push([149, y], [651, y]);
  return (
    <g>
      <path d={sagPath(sag)} fill="none" stroke="#2f3a2f" strokeWidth="1.2" />
      {sides && <path d="M149 62 V384 M651 62 V384" fill="none" stroke="#2f3a2f" strokeWidth="1.2" />}
      {[...top, ...side].map(([x, y], i) => (
        <g key={i} className="twinkle" style={{ animationDelay: `${(i % 7) * 0.35}s` }}>
          <circle cx={x} cy={y + 4} r="7" fill={colors[i % colors.length]} opacity="0.3" />
          <ellipse cx={x} cy={y + 4} rx="2.6" ry="3.6" fill={colors[i % colors.length]} />
        </g>
      ))}
    </g>
  );
}

// thick scalloped pine garland along the top of the frame
function PineGarland({ berries = true }) {
  const pts = sagPoints(10, 14);
  return (
    <g>
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y + 2} r="9" fill={i % 2 ? '#2f6b3a' : '#24573a'} />
          <path d={`M${x - 9} ${y + 2} l4 -3 l2 4 l3 -4 l2 4 l3 -4 l3 3`} fill="none" stroke="#3f8a4a" strokeWidth="1.2" />
        </g>
      ))}
      {berries && pts.filter((_, i) => i % 4 === 0).map(([x, y], i) => <circle key={`b${i}`} cx={x + 3} cy={y + 8} r="2.4" fill="#d22b2b" />)}
    </g>
  );
}

const Wreath = () => (
  <g transform="translate(728 186)">
    <circle r="24" fill="none" stroke="#24573a" strokeWidth="12" />
    <circle r="24" fill="none" stroke="#3f8a4a" strokeWidth="5" strokeDasharray="4 6" />
    {[0, 50, 100, 150, 200, 250, 300].map((a) => (
      <circle key={a} cx={24 * Math.cos((a * Math.PI) / 180)} cy={24 * Math.sin((a * Math.PI) / 180)} r="2.8" fill="#d22b2b" />
    ))}
    <path d="M-12 20 Q0 12 12 20 L8 36 L0 26 L-8 36Z" fill="#c81e1e" />
    <circle cy="20" r="3.5" fill="#a51616" />
  </g>
);

function ChristmasTree({ x = 716, base = 588, lightsOn = true }) {
  const tiers = [
    [base - 40, 62],
    [base - 85, 50],
    [base - 125, 38],
    [base - 160, 26],
  ];
  const balls = [
    [-28, -50, '#d22b2b'], [18, -58, '#ffd23f'], [-10, -96, '#3b82f6'], [24, -100, '#d22b2b'],
    [-16, -134, '#ffd23f'], [10, -140, '#e879f9'], [-30, -20, '#3b82f6'], [30, -24, '#e879f9'],
  ];
  return (
    <g transform={`translate(${x} 0)`}>
      <ellipse cx="0" cy={base - 2} rx="60" ry="6" fill="rgba(0,0,0,0.15)" />
      <rect x="-7" y={base - 40} width="14" height="34" fill="#6b4226" />
      {tiers.map(([y, w], i) => (
        <path key={i} d={`M0 ${y - w * 1.1} L${w} ${y} Q0 ${y + 8} ${-w} ${y}Z`} fill={i % 2 ? '#2f6b3a' : '#24573a'} />
      ))}
      <path d={`M-52 ${base - 52} Q0 ${base - 30} 46 ${base - 70} M-40 ${base - 98} Q0 ${base - 76} 36 ${base - 112} M-28 ${base - 136} Q0 ${base - 118} 22 ${base - 148}`} fill="none" stroke="#ffd23f" strokeWidth="1.5" opacity="0.8" />
      {balls.map(([bx, by, c], i) => (
        <circle key={i} cx={bx} cy={base + by} r="4" fill={c} />
      ))}
      {lightsOn &&
        Array.from({ length: 14 }, (_, i) => (
          <circle key={`l${i}`} className="twinkle" style={{ animationDelay: `${(i % 5) * 0.4}s` }} cx={((i * 37) % 80) - 40 + (i % 2) * 6} cy={base - 30 - ((i * 23) % 140)} r="2" fill={['#fff3b0', '#ff8a8a', '#9be7ff'][i % 3]} />
        ))}
      <path d={`M0 ${base - 202} l4 9 l10 1 l-8 6 l3 10 l-9 -6 l-9 6 l3 -10 l-8 -6 l10 -1z`} fill="#ffd23f" />
      {/* presents */}
      <rect x="-64" y={base - 24} width="26" height="20" fill="#c81e1e" />
      <rect x="-53" y={base - 24} width="4" height="20" fill="#ffd23f" />
      <rect x="34" y={base - 20} width="24" height="16" fill="#2563eb" />
      <rect x="44" y={base - 20} width="4" height="16" fill="#f8fafc" />
    </g>
  );
}

const SnowSill = () => (
  <g fill="#f8fbff">
    <path d="M124 392 Q140 384 170 389 Q200 383 240 388 Q300 384 360 389 Q420 383 480 389 Q560 383 620 389 Q650 384 676 392 Z" />
    <path d="M136 53 Q180 47 230 51 Q300 46 360 51 Q440 46 520 51 Q600 47 664 53 L664 57 L136 57Z" opacity="0.9" />
  </g>
);

const StarLantern = ({ x = 470, size = 1 }) => (
  <g className="sway-slow">
    <line x1={x} y1="60" x2={x} y2={128 - 24 * size} stroke="#6b5a3a" strokeWidth="1" />
    <circle className="decor-glow" cx={x} cy="128" r={40 * size} fill="#ffd36b" opacity="0.3" />
    <path
      d={Array.from({ length: 10 }, (_, i) => {
        const r = (i % 2 ? 11 : 26) * size;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        return `${i ? 'L' : 'M'}${x + r * Math.cos(a)} ${128 + r * Math.sin(a)}`;
      }).join(' ') + 'Z'}
      fill="#ffcc33"
      stroke="#e08a00"
      strokeWidth="1.5"
    />
    <path
      d={Array.from({ length: 10 }, (_, i) => {
        const r = (i % 2 ? 5 : 13) * size;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        return `${i ? 'L' : 'M'}${x + r * Math.cos(a)} ${128 + r * Math.sin(a)}`;
      }).join(' ') + 'Z'}
      fill="#fff1b8"
    />
    {[-8, -3, 2, 7].map((dx) => (
      <path key={dx} d={`M${x + dx * size} ${128 + 20 * size} v${18 + Math.abs(dx)}`} stroke="#e08a00" strokeWidth="1.2" />
    ))}
  </g>
);

const Kandil = ({ x = 470 }) => (
  <g className="sway-slow">
    <line x1={x} y1="60" x2={x} y2="98" stroke="#6b5a3a" strokeWidth="1" />
    <circle className="decor-glow" cx={x} cy="124" r="38" fill="#ffb347" opacity="0.35" />
    <path d={`M${x - 16} 100 L${x + 16} 100 L${x + 26} 120 L${x + 16} 140 L${x - 16} 140 L${x - 26} 120Z`} fill="#e8542b" stroke="#ffcf5a" strokeWidth="1.5" />
    <path d={`M${x - 26} 120 H${x + 26} M${x - 8} 100 L${x - 13} 140 M${x + 8} 100 L${x + 13} 140`} stroke="#ffcf5a" strokeWidth="1.2" />
    <circle cx={x} cy="120" r="5" fill="#ffe08a" />
    {[-12, -6, 0, 6, 12].map((dx) => (
      <path key={dx} d={`M${x + dx} 140 v${18 + (Math.abs(dx) % 7) * 2}`} stroke="#ffcf5a" strokeWidth="1.3" />
    ))}
  </g>
);

function Diyas({ xs }) {
  return (
    <g>
      {xs.map((x, i) => (
        <g key={x}>
          <circle className="decor-glow" cx={x} cy="383" r="11" fill="#ffb347" opacity="0.4" />
          <path d={`M${x - 9} 387 Q${x} 399 ${x + 9} 387Z`} fill="#b5542a" />
          <path d={`M${x - 9} 387 Q${x} 391 ${x + 9} 387`} fill="none" stroke="#ffcf5a" strokeWidth="1" />
          <path className="flame" style={{ animationDelay: `${i * 0.2}s` }} d={`M${x} 375 Q${x + 3.5} 382 ${x} 387 Q${x - 3.5} 382 ${x} 375Z`} fill="#ffcf3a" />
        </g>
      ))}
    </g>
  );
}

function Rangoli({ x = 110, y = 566 }) {
  const ring = (r, n, c, size) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return <ellipse key={`${r}-${i}`} cx={x + r * Math.cos(a)} cy={y + r * 0.35 * Math.sin(a)} rx={size} ry={size * 0.45} fill={c} transform={`rotate(${(a * 180) / Math.PI} ${x + r * Math.cos(a)} ${y + r * 0.35 * Math.sin(a)})`} />;
    });
  return (
    <g>
      <ellipse cx={x} cy={y} rx="62" ry="21" fill="#f8e3c0" opacity="0.6" />
      {ring(50, 16, '#e11d48', 8)}
      {ring(36, 12, '#f59e0b', 7)}
      {ring(22, 8, '#16a34a', 6)}
      <ellipse cx={x} cy={y} rx="10" ry="4" fill="#7c3aed" />
      <ellipse cx={x} cy={y} rx="4" ry="1.6" fill="#fde047" />
    </g>
  );
}

function JackOLantern({ x = 604, s = 1 }) {
  return (
    <g transform={`translate(${x} 392) scale(${s})`}>
      <circle className="decor-glow night-glow" cx="0" cy="-14" r="30" fill="#ff9a2e" opacity="0.35" />
      <ellipse cx="-9" cy="-14" rx="11" ry="14" fill="#e8731c" />
      <ellipse cx="9" cy="-14" rx="11" ry="14" fill="#e8731c" />
      <ellipse cx="0" cy="-14" rx="11" ry="15" fill="#f08a2a" />
      <path d="M-2 -28 q2 -8 6 -9 l1 3 q-3 1 -4 7z" fill="#4a6b2a" />
      <path d="M-11 -18 l4 -6 l4 6z M3 -18 l4 -6 l4 6z M-2 -14 l2 -3 l2 3z M-12 -9 q12 9 24 0 l-3 3 l-3 -2 l-3 3 l-3 -3 l-3 3 l-3 -3 l-3 2z" fill="#ffd36b" />
    </g>
  );
}

const SmallPumpkin = ({ x, c = '#e8731c' }) => (
  <g transform={`translate(${x} 392)`}>
    <ellipse cx="0" cy="-8" rx="10" ry="8" fill={c} />
    <path d="M-4 -15 Q0 -1 4 -15" fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="1" />
    <rect x="-1" y="-19" width="2.4" height="5" rx="1" fill="#4a6b2a" />
  </g>
);

const Cobweb = () => (
  <g stroke="rgba(255,255,255,0.7)" strokeWidth="0.8" fill="none">
    {[0, 18, 36, 54, 72, 90].map((a) => (
      <line key={a} x1="150" y1="60" x2={150 + 80 * Math.cos((a * Math.PI) / 180)} y2={60 + 80 * Math.sin((a * Math.PI) / 180)} />
    ))}
    {[22, 40, 58, 74].map((r) => (
      <path key={r} d={[0, 18, 36, 54, 72, 90].map((a, i) => `${i ? 'L' : 'M'}${150 + r * Math.cos((a * Math.PI) / 180)} ${60 + r * Math.sin((a * Math.PI) / 180)}`).join(' ')} />
    ))}
    <line x1="196" y1="60" x2="196" y2="112" className="spider-thread" />
    <g className="spider" fill="#1a1423" stroke="#1a1423">
      <circle cx="196" cy="116" r="4" />
      <path d="M192 114 l-6 -4 M192 117 l-7 0 M192 119 l-6 4 M200 114 l6 -4 M200 117 l7 0 M200 119 l6 4" strokeWidth="1" />
    </g>
  </g>
);

function maple(x, y, s, c, rot = 0) {
  return (
    <path
      key={`${x}-${y}`}
      transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
      d="M0 -10 L2 -5 L6 -7 L5 -2 L10 -1 L6 2 L7 6 L2 4 L1 9 L0 7 L-1 9 L-2 4 L-7 6 L-6 2 L-10 -1 L-5 -2 L-6 -7 L-2 -5Z"
      fill={c}
    />
  );
}

function LeafGarland() {
  const pts = sagPoints(14, 12);
  const colors = ['#c8551b', '#e0a028', '#9a3412', '#d97706', '#b91c1c'];
  return (
    <g>
      <path d={sagPath(12)} fill="none" stroke="#6b4a2a" strokeWidth="1.4" />
      {pts.map(([x, y], i) => maple(x, y + 7, 0.9, colors[i % colors.length], (i % 2 ? 25 : -25)))}
    </g>
  );
}

function FlagFan({ x, y, r = 34 }) {
  const stripes = ['#b91c1c', '#f8fafc', '#b91c1c', '#f8fafc', '#b91c1c'];
  return (
    <g transform={`translate(${x} ${y})`}>
      {stripes.map((c, i) => {
        const rr = r - i * (r / stripes.length);
        return <path key={i} d={`M${-rr} 0 A${rr} ${rr} 0 0 0 ${rr} 0Z`} fill={c} />;
      })}
      <path d={`M${-r * 0.38} 0 A${r * 0.38} ${r * 0.38} 0 0 0 ${r * 0.38} 0Z`} fill="#1d4ed8" />
      {[-0.2, 0, 0.2].map((dx) => (
        <circle key={dx} cx={dx * r} cy={r * 0.15} r="1.6" fill="#fff" />
      ))}
      {Array.from({ length: 7 }, (_, i) => {
        const a = (Math.PI * (i + 0.5)) / 7;
        return <line key={i} x1="0" y1="0" x2={-r * Math.cos(a)} y2={r * Math.sin(a)} stroke="rgba(0,0,0,0.12)" strokeWidth="1" />;
      })}
    </g>
  );
}

function Bunting({ colors, sag = 12 }) {
  return (
    <g>
      <path d={sagPath(sag)} fill="none" stroke="#7a6a55" strokeWidth="1" />
      {sagPoints(20, sag).map(([x, y], i) => (
        <path key={i} d={`M${x - 8} ${y} L${x + 8} ${y} L${x} ${y + 15}Z`} fill={colors[i % colors.length]} />
      ))}
    </g>
  );
}

function Toran({ leaves = true }) {
  const pts = sagPoints(12, 10);
  return (
    <g>
      <path d={sagPath(10)} fill="none" stroke="#7a6a55" strokeWidth="1" />
      {leaves &&
        pts.filter((_, i) => i % 2 === 0).map(([x, y], i) => <path key={`l${i}`} d={`M${x} ${y + 4} q-6 10 0 20 q6 -10 0 -20z`} fill={i % 2 ? '#3f8a3a' : '#2f6b2a'} />)}
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y + 3} r="5" fill={i % 2 ? '#ffb000' : '#ff7a00'} />
      ))}
      {pts.filter((_, i) => i % 5 === 2).map(([x, y], i) => (
        <g key={`s${i}`}>
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={x} cy={y + 11 + k * 8} r="4" fill={k % 2 ? '#ffb000' : '#ff7a00'} />
          ))}
        </g>
      ))}
    </g>
  );
}

// a small festive altar on a wall shelf (no idol): marigolds, a diya and modaks
const Altar = () => (
  <g>
    <circle className="decor-glow" cx="78" cy="300" r="40" fill="#ffb347" opacity="0.25" />
    <rect x="28" y="318" width="100" height="7" rx="2" fill="#8a5a33" />
    <path d="M28 318 Q53 330 78 318 Q103 330 128 318" fill="none" stroke="#ff8c00" strokeWidth="5" strokeDasharray="1 5" strokeLinecap="round" />
    <path d="M44 318 h32 a2 2 0 0 0 0 -4 h-32 a2 2 0 0 0 0 4z" fill="#c0c0c0" />
    {[48, 55, 62, 69, 52, 59, 66].map((mx, i) => (
      <path key={i} d={`M${mx} ${i < 4 ? 314 : 308} q4 -9 0 -12 q-4 3 0 12z`} fill="#fff4de" stroke="#e8d3a8" strokeWidth="0.6" />
    ))}
    <path d="M96 318 Q104 326 112 318Z" fill="#b5542a" />
    <path className="flame" d="M104 306 Q107 312 104 317 Q101 312 104 306Z" fill="#ffcf3a" />
    {[34, 122].map((fx) => (
      <g key={fx}>
        <circle cx={fx} cy="312" r="5" fill="#ff8c00" />
        <circle cx={fx} cy="312" r="2" fill="#ffb000" />
      </g>
    ))}
  </g>
);

function DeskFlag({ x = 250 }) {
  // on the (scaled) desk top, y ~496
  return (
    <g transform={`translate(${x} 496)`}>
      <rect x="-6" y="-2" width="12" height="3" rx="1" fill="#555" />
      <rect x="-0.8" y="-46" width="1.6" height="44" fill="#8a8a8a" />
      <rect x="0.8" y="-45" width="28" height="6" fill="#ff9933" />
      <rect x="0.8" y="-39" width="28" height="6" fill="#ffffff" />
      <rect x="0.8" y="-33" width="28" height="6" fill="#138808" />
      <circle cx="14.8" cy="-36" r="2.3" fill="none" stroke="#000080" strokeWidth="0.8" />
    </g>
  );
}

function WallKite({ x = 730, y = 190 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(12)`}>
      <path d="M0 -26 L20 0 L0 30 L-20 0Z" fill="#e11d48" />
      <path d="M0 -26 L20 0 L0 0Z" fill="#facc15" />
      <path d="M-20 0 L0 30 L0 0Z" fill="#2563eb" />
      <path d="M-20 0 H20 M0 -26 V30" stroke="#fff" strokeWidth="0.8" />
      <path d="M0 30 q6 10 -2 18 q-8 8 2 16" fill="none" stroke="#e11d48" strokeWidth="1.4" />
    </g>
  );
}

export function RoomDecor({ holiday }) {
  switch (holiday) {
    case 'christmas':
      return (
        <g>
          <SnowSill />
          <PineGarland />
          <StringLights colors={['#ff4d4d', '#ffd84d', '#4dd2ff', '#6dff7a']} sides={false} sag={16} />
          <Wreath />
          <ChristmasTree />
        </g>
      );
    case 'christmas-in':
      return (
        <g>
          <StringLights colors={['#ffd84d', '#ff9a4d', '#ffffff']} />
          <StarLantern x={470} size={1.25} />
          <ChristmasTree lightsOn />
        </g>
      );
    case 'newyear':
      return (
        <g>
          <StringLights colors={['#ffd84d', '#ffffff', '#f5c542', '#c0c0ff']} sides={false} />
          <Bunting colors={['#d4af37', '#c0c0c0', '#1f2937']} sag={22} />
        </g>
      );
    case 'halloween':
      return (
        <g>
          <Cobweb />
          <StringLights colors={['#ff8a1f', '#a855f7']} sides={false} />
          <JackOLantern x={600} s={1.15} />
          <SmallPumpkin x={630} />
          <SmallPumpkin x={575} c="#f2a03d" />
        </g>
      );
    case 'thanksgiving':
      return (
        <g>
          <LeafGarland />
          <SmallPumpkin x={590} />
          <SmallPumpkin x={612} c="#f2c14e" />
          <SmallPumpkin x={634} c="#d9772b" />
        </g>
      );
    case 'july4':
      return (
        <g>
          <FlagFan x={275} y={60} />
          <FlagFan x={525} y={60} />
          <Bunting colors={['#b91c1c', '#f8fafc', '#1d4ed8']} sag={8} />
        </g>
      );
    case 'diwali':
      return (
        <g>
          <StringLights colors={['#ffcf5a', '#ffb347', '#ffe58a']} />
          <Toran leaves />
          <Kandil x={470} />
          <Diyas xs={[136, 520, 546, 572, 598, 624, 650]} />
          <Rangoli />
        </g>
      );
    case 'ganesh':
      return (
        <g>
          <Toran leaves />
          <Altar />
        </g>
      );
    case 'holi':
      return <Bunting colors={['#ec4899', '#22c55e', '#facc15', '#3b82f6', '#f97316']} />;
    case 'sankranti':
      return (
        <g>
          <Toran leaves={false} />
          <WallKite />
        </g>
      );
    case 'independence':
      return (
        <g>
          <Bunting colors={['#ff9933', '#ffffff', '#138808']} />
          <DeskFlag x={560} />
        </g>
      );
    default:
      return null;
  }
}

/* ---------------- outside the window (500x330) ---------------- */

function Fireworks({ colors }) {
  const bursts = [
    [110, 70, 0],
    [380, 55, 1.1],
    [250, 95, 2.0],
    [430, 120, 2.9],
    [70, 130, 3.7],
  ];
  return (
    <g>
      {bursts.map(([x, y, delay], i) => (
        <g key={i}>
          {/* rocket trail rising to the burst */}
          <line className="rocket" style={{ animationDelay: `${delay}s` }} x1={x} y1="300" x2={x} y2={y + 6} stroke={colors[i % colors.length]} strokeWidth="1.2" strokeDasharray="6 300" />
          <g className="firework" style={{ animationDelay: `${delay}s`, transformOrigin: `${x}px ${y}px` }}>
            {Array.from({ length: 16 }, (_, k) => {
              const a = (k / 16) * Math.PI * 2;
              const c = colors[(i + k) % colors.length];
              return (
                <g key={k}>
                  <line x1={x + 5 * Math.cos(a)} y1={y + 5 * Math.sin(a)} x2={x + 24 * Math.cos(a)} y2={y + 24 * Math.sin(a)} stroke={c} strokeWidth="1.6" strokeLinecap="round" />
                  <circle cx={x + 29 * Math.cos(a)} cy={y + 29 * Math.sin(a)} r="1.4" fill={c} />
                </g>
              );
            })}
            {Array.from({ length: 8 }, (_, k) => {
              const a = (k / 8) * Math.PI * 2 + 0.2;
              return <circle key={`in${k}`} cx={x + 12 * Math.cos(a)} cy={y + 12 * Math.sin(a)} r="1.3" fill="#ffffff" />;
            })}
          </g>
        </g>
      ))}
    </g>
  );
}

function Kites() {
  const kites = [
    [90, 60, '#e11d48', '#facc15', 0],
    [320, 40, '#2563eb', '#f8fafc', 1.2],
    [420, 95, '#f59e0b', '#7c3aed', 0.6],
    [200, 110, '#16a34a', '#facc15', 1.8],
    [470, 40, '#db2777', '#22d3ee', 0.9],
    [40, 140, '#7c3aed', '#fb923c', 2.2],
  ];
  return (
    <g>
      {kites.map(([x, y, c1, c2, d], i) => (
        <g key={i} className="kite" style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${y + 10}px` }}>
          <path d={`M${x} ${y} L${x + 10} ${y + 12} L${x} ${y + 26} L${x - 10} ${y + 12}Z`} fill={c1} />
          <path d={`M${x} ${y} L${x + 10} ${y + 12} L${x} ${y + 12}Z M${x - 10} ${y + 12} L${x} ${y + 26} L${x} ${y + 12}Z`} fill={c2} />
          <path d={`M${x} ${y + 26} q4 8 -2 14 q-5 6 2 12`} fill="none" stroke={c1} strokeWidth="1" />
          <path d={`M${x} ${y + 12} L${x - 60 + i * 24} 330`} stroke="#ffffff" strokeWidth="0.4" opacity="0.5" />
        </g>
      ))}
    </g>
  );
}

function Bats() {
  return (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} className="bat" style={{ animationDelay: `${i * 2.1}s` }}>
          <path transform={`translate(0 ${50 + i * 26}) scale(${1 - i * 0.12})`} d="M0 0 q6 -7 11 0 q2 -3 4 0 q2 -3 4 0 q5 -7 11 0 q-7 2 -15 7 q-8 -5 -15 -7Z" fill="#1a1423" />
        </g>
      ))}
    </g>
  );
}

function HoliColors() {
  const puffs = [
    [120, 120, '#ec4899', 0],
    [330, 90, '#22c55e', 1],
    [240, 150, '#facc15', 2],
    [420, 140, '#3b82f6', 3],
    [60, 80, '#f97316', 1.5],
  ];
  return (
    <g>
      {puffs.map(([x, y, c, d], i) => (
        <circle key={i} className="holi-puff" cx={x} cy={y} r="30" fill={c} style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${y}px` }} />
      ))}
    </g>
  );
}

// colour splashes on the glass itself
function HoliSplashes() {
  const s = [
    [40, 40, '#ec4899', 1],
    [460, 60, '#22c55e', 0.9],
    [70, 250, '#facc15', 0.8],
    [440, 230, '#3b82f6', 1.1],
    [250, 30, '#f97316', 0.7],
  ];
  return (
    <g opacity="0.55">
      {s.map(([x, y, c, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`} fill={c}>
          <circle r="14" />
          <circle cx="12" cy="-8" r="6" />
          <circle cx="-13" cy="6" r="5" />
          <circle cx="4" cy="15" r="4" />
          <circle cx="20" cy="6" r="2.5" />
          <circle cx="-8" cy="-16" r="3" />
          <rect x="-2" y="8" width="4" height="22" rx="2" />
        </g>
      ))}
    </g>
  );
}

function FallingLeaves() {
  const colors = ['#c8551b', '#e0a028', '#9a3412', '#b91c1c'];
  return (
    <g>
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} className="leaf-fall" style={{ animationDelay: `${(i * 0.9) % 6}s`, animationDuration: `${6 + (i % 4)}s` }}>
          {maple(20 + i * 40, -10, 0.7, colors[i % colors.length], i * 30)}
        </g>
      ))}
    </g>
  );
}

export function SkyDecor({ holiday, isDay }) {
  const night = !isDay;
  switch (holiday) {
    case 'newyear':
      return <Fireworks colors={['#ffd84d', '#ff6b6b', '#7dd3fc', '#ffffff', '#c084fc']} />;
    case 'july4':
      return night ? <Fireworks colors={['#ef4444', '#ffffff', '#3b82f6']} /> : null;
    case 'diwali':
      return night ? <Fireworks colors={['#ffcf5a', '#ff7a1a', '#ffffff', '#4ade80']} /> : null;
    case 'halloween':
      return <Bats />;
    case 'holi':
      return (
        <g>
          {isDay && <HoliColors />}
          <HoliSplashes />
        </g>
      );
    case 'sankranti':
    case 'independence':
      return isDay ? <Kites /> : null;
    case 'thanksgiving':
      return <FallingLeaves />;
    default:
      return null;
  }
}
