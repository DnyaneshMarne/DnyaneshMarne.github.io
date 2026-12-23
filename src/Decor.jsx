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

// points along a gently sagging line across the top of the window
function sagPoints(step = 24, sag = 14) {
  const pts = [];
  for (let x = 156; x <= 644; x += step) {
    const seg = (x - 150) % 250;
    pts.push([x, 60 + sag * Math.sin((Math.PI * seg) / 250)]);
  }
  return pts;
}
const sagPath = (sag = 14) => `M150 60 Q275 ${60 + sag * 2} 400 60 Q525 ${60 + sag * 2} 650 60`;

function StringLights({ colors, sides = true }) {
  const top = sagPoints(22);
  const side = [];
  if (sides) for (let y = 84; y < 384; y += 26) side.push([149, y], [651, y]);
  const all = [...top, ...side];
  return (
    <g className="decor-lights">
      <path d={sagPath()} fill="none" stroke="#2f3a2f" strokeWidth="1.2" />
      {sides && <path d="M149 62 V384 M651 62 V384" fill="none" stroke="#2f3a2f" strokeWidth="1.2" />}
      {all.map(([x, y], i) => (
        <g key={i} className="twinkle" style={{ animationDelay: `${(i % 7) * 0.35}s` }}>
          <circle cx={x} cy={y + 4} r="7" fill={colors[i % colors.length]} opacity="0.25" />
          <ellipse cx={x} cy={y + 4} rx="2.6" ry="3.6" fill={colors[i % colors.length]} />
        </g>
      ))}
    </g>
  );
}

const Wreath = () => (
  <g transform="translate(728 186)">
    <circle r="24" fill="none" stroke="#2f6b3a" strokeWidth="11" />
    <circle r="24" fill="none" stroke="#3f8a4a" strokeWidth="5" strokeDasharray="4 6" />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <circle key={a} cx={24 * Math.cos((a * Math.PI) / 180)} cy={24 * Math.sin((a * Math.PI) / 180)} r="2.6" fill="#d22b2b" />
    ))}
    <path d="M-10 18 L0 24 L10 18 L8 32 L0 26 L-8 32Z" fill="#d22b2b" />
  </g>
);

const StarLantern = ({ x = 290 }) => (
  <g className="sway-slow">
    <line x1={x} y1="60" x2={x} y2="104" stroke="#6b5a3a" strokeWidth="1" />
    <circle className="decor-glow" cx={x} cy="128" r="34" fill="#ffd36b" opacity="0.25" />
    <path
      d={Array.from({ length: 10 }, (_, i) => {
        const r = i % 2 ? 10 : 24;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        return `${i ? 'L' : 'M'}${x + r * Math.cos(a)} ${128 + r * Math.sin(a)}`;
      }).join(' ') + 'Z'}
      fill="#ffcc33"
      stroke="#e0a100"
      strokeWidth="1"
    />
    <path d={`M${x - 6} 150 l-2 18 M${x} 151 v20 M${x + 6} 150 l2 18`} stroke="#e0a100" strokeWidth="1.2" />
  </g>
);

const Kandil = ({ x = 290 }) => (
  <g className="sway-slow">
    <line x1={x} y1="60" x2={x} y2="100" stroke="#6b5a3a" strokeWidth="1" />
    <circle className="decor-glow" cx={x} cy="122" r="34" fill="#ffb347" opacity="0.3" />
    <path d={`M${x - 14} 104 L${x + 14} 104 L${x + 22} 120 L${x + 14} 136 L${x - 14} 136 L${x - 22} 120Z`} fill="#e8542b" stroke="#ffcf5a" strokeWidth="1.5" />
    <path d={`M${x - 22} 120 H${x + 22}`} stroke="#ffcf5a" strokeWidth="1.5" />
    {[-10, -4, 2, 8].map((dx) => (
      <path key={dx} d={`M${x + dx} 136 v${16 + (dx % 3) * 3}`} stroke="#ffcf5a" strokeWidth="1.2" />
    ))}
  </g>
);

const Diyas = () => (
  <g>
    {[520, 546, 572, 598, 624].map((x, i) => (
      <g key={x}>
        <circle className="decor-glow" cx={x} cy="384" r="10" fill="#ffb347" opacity="0.35" />
        <path d={`M${x - 8} 388 Q${x} 398 ${x + 8} 388Z`} fill="#b5542a" />
        <path className="flame" style={{ animationDelay: `${i * 0.2}s` }} d={`M${x} 377 Q${x + 3} 383 ${x} 387 Q${x - 3} 383 ${x} 377Z`} fill="#ffcf3a" />
      </g>
    ))}
  </g>
);

const Pumpkin = ({ x = 600 }) => (
  <g>
    <circle className="decor-glow night-glow" cx={x} cy="378" r="22" fill="#ff9a2e" opacity="0.3" />
    <ellipse cx={x} cy="380" rx="16" ry="12" fill="#e8731c" />
    <path d={`M${x - 6} 369 Q${x} 392 ${x + 6} 369`} fill="none" stroke="#c85d12" strokeWidth="1.2" />
    <rect x={x - 1.5} y="364" width="3" height="6" rx="1" fill="#4a6b2a" />
    <path d={`M${x - 8} 377 l3 -3 l3 3Z M${x + 2} 377 l3 -3 l3 3Z M${x - 7} 384 Q${x} 389 ${x + 7} 384 Q${x} 386 ${x - 7} 384Z`} fill="#ffd36b" />
  </g>
);

function Bunting({ colors }) {
  const pts = sagPoints(20, 12);
  return (
    <g>
      <path d={sagPath(12)} fill="none" stroke="#7a6a55" strokeWidth="1" />
      {pts.map(([x, y], i) => (
        <path key={i} d={`M${x - 8} ${y} L${x + 8} ${y} L${x} ${y + 14}Z`} fill={colors[i % colors.length]} />
      ))}
    </g>
  );
}

function Toran() {
  const pts = sagPoints(14, 10);
  return (
    <g>
      <path d={sagPath(10)} fill="none" stroke="#7a6a55" strokeWidth="1" />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y + 3} r="4.5" fill={i % 2 ? '#ffb000' : '#ff7a00'} />
          {i % 3 === 0 && <path d={`M${x} ${y + 6} l-4 12 l4 4 l4 -4Z`} fill="#3f8a3a" />}
        </g>
      ))}
    </g>
  );
}

function LeafGarland() {
  const pts = sagPoints(16, 12);
  const colors = ['#c8551b', '#e0a028', '#9a3412', '#d97706'];
  return (
    <g>
      <path d={sagPath(12)} fill="none" stroke="#6b4a2a" strokeWidth="1" />
      {pts.map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y + 5} rx="6" ry="3.5" fill={colors[i % colors.length]} transform={`rotate(${(i % 2 ? 35 : -35)} ${x} ${y + 5})`} />
      ))}
    </g>
  );
}

export function RoomDecor({ holiday }) {
  switch (holiday) {
    case 'christmas':
      return (
        <g>
          <StringLights colors={['#ff4d4d', '#ffd84d', '#4dd2ff', '#6dff7a']} />
          <Wreath />
        </g>
      );
    case 'christmas-in':
      return (
        <g>
          <StringLights colors={['#ffd84d', '#ff9a4d', '#ffffff']} sides={false} />
          <StarLantern x={470} />
        </g>
      );
    case 'newyear':
      return <StringLights colors={['#ffd84d', '#ffffff', '#ffd84d', '#c0c0ff']} sides={false} />;
    case 'halloween':
      return (
        <g>
          <StringLights colors={['#ff8a1f', '#a855f7']} sides={false} />
          <Pumpkin />
        </g>
      );
    case 'thanksgiving':
      return (
        <g>
          <LeafGarland />
          <Pumpkin x={610} />
        </g>
      );
    case 'july4':
      return <Bunting colors={['#b91c1c', '#f8fafc', '#1d4ed8']} />;
    case 'diwali':
      return (
        <g>
          <StringLights colors={['#ffcf5a', '#ffb347', '#ffe58a']} />
          <Kandil x={470} />
          <Diyas />
        </g>
      );
    case 'ganesh':
      return <Toran />;
    case 'holi':
      return <Bunting colors={['#ec4899', '#22c55e', '#facc15', '#3b82f6', '#f97316']} />;
    case 'sankranti':
      return <Toran />;
    case 'independence':
      return <Bunting colors={['#ff9933', '#ffffff', '#138808']} />;
    default:
      return null;
  }
}

/* ---------------- outside the window ---------------- */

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
        <g key={i} className="firework" style={{ animationDelay: `${delay}s`, transformOrigin: `${x}px ${y}px` }}>
          {Array.from({ length: 14 }, (_, k) => {
            const a = (k / 14) * Math.PI * 2;
            return <line key={k} x1={x + 4 * Math.cos(a)} y1={y + 4 * Math.sin(a)} x2={x + 22 * Math.cos(a)} y2={y + 22 * Math.sin(a)} stroke={colors[(i + k) % colors.length]} strokeWidth="1.6" strokeLinecap="round" />;
          })}
        </g>
      ))}
    </g>
  );
}

function Kites() {
  const kites = [
    [90, 60, '#e11d48', 0],
    [320, 40, '#2563eb', 1.2],
    [420, 95, '#f59e0b', 0.6],
    [200, 110, '#16a34a', 1.8],
  ];
  return (
    <g>
      {kites.map(([x, y, c, d], i) => (
        <g key={i} className="kite" style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${y + 10}px` }}>
          <path d={`M${x} ${y} L${x + 9} ${y + 11} L${x} ${y + 24} L${x - 9} ${y + 11}Z`} fill={c} />
          <path d={`M${x - 9} ${y + 11} H${x + 9} M${x} ${y} V${y + 24}`} stroke="#fff" strokeWidth="0.6" opacity="0.7" />
          <path d={`M${x} ${y + 24} q4 8 -2 14 q-5 6 2 12`} fill="none" stroke={c} strokeWidth="1" />
          <path d={`M${x} ${y + 12} L${x - 40 + i * 20} 330`} stroke="#ffffff" strokeWidth="0.4" opacity="0.5" />
        </g>
      ))}
    </g>
  );
}

function Bats() {
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <g key={i} className="bat" style={{ animationDelay: `${i * 2.3}s` }}>
          <path transform={`translate(0 ${60 + i * 30})`} d="M0 0 q6 -6 10 0 q2 -3 4 0 q2 -3 4 0 q4 -6 10 0 q-6 2 -14 6 q-8 -4 -14 -6Z" fill="#1a1423" />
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
  ];
  return (
    <g>
      {puffs.map(([x, y, c, d], i) => (
        <circle key={i} className="holi-puff" cx={x} cy={y} r="30" fill={c} style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${y}px` }} />
      ))}
    </g>
  );
}

function FallingLeaves() {
  const colors = ['#c8551b', '#e0a028', '#9a3412'];
  return (
    <g>
      {Array.from({ length: 10 }, (_, i) => (
        <ellipse key={i} className="leaf-fall" cx={30 + i * 47} cy={-10} rx="4" ry="2.4" fill={colors[i % 3]} style={{ animationDelay: `${(i * 0.9) % 6}s`, animationDuration: `${6 + (i % 4)}s` }} />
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
      return isDay ? <HoliColors /> : null;
    case 'sankranti':
    case 'independence':
      return isDay ? <Kites /> : null;
    case 'thanksgiving':
      return <FallingLeaves />;
    default:
      return null;
  }
}
