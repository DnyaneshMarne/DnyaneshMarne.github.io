// Tiny app UIs for the monitor, one per job. Drawn inside the screen box
// (x 306..494, y 336..442). The person's head covers roughly x 368..432
// below y 362, so the interesting bits sit on the left, right and top.

const X = 306;
const Y = 336;
const W = 188;
const H = 106;

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function CodeLines({ x, y, w, rows, colors, seed, step = 7, scroll = false }) {
  const r = rng(seed);
  const lines = [];
  let indent = 0;
  for (let i = 0; i < rows; i++) {
    let cx = x + indent * 6;
    const segs = [];
    const n = 1 + Math.floor(r() * 3);
    for (let j = 0; j < n; j++) {
      const sw = 6 + r() * 18;
      if (cx + sw > x + w) break;
      segs.push(<rect key={`${i}-${j}`} x={cx} y={y + i * step} width={sw} height={3} rx={1.5} fill={colors[Math.floor(r() * colors.length)]} />);
      cx += sw + 3;
    }
    lines.push(...segs);
    indent = Math.max(0, Math.min(3, indent + (r() < 0.35 ? 1 : r() < 0.5 ? -1 : 0)));
  }
  if (!scroll) return <g>{lines}</g>;
  return (
    <g className="ui-scroll">
      {lines}
      <g transform={`translate(0 ${rows * step})`}>{lines}</g>
    </g>
  );
}

/* AWS: a Cloudscape-style console page */
function Console() {
  const rows = [0, 1, 2, 3, 4, 5, 6];
  return (
    <g>
      <rect x={X} y={Y} width={W} height={H} fill="#ffffff" />
      <rect x={X} y={Y} width={W} height={10} fill="#161d26" />
      <rect x={X + 5} y={Y + 3.5} width={12} height={3} rx={1} fill="#8c96a3" />
      <rect x={X + 70} y={Y + 2.5} width={52} height={5} rx={2.5} fill="#2b3442" />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={X + 166 + i * 7} cy={Y + 5} r={1.6} fill="#8c96a3" />
      ))}
      {/* side navigation */}
      <rect x={X} y={Y + 10} width={42} height={H - 10} fill="#f6f6f9" />
      <rect x={X + 5} y={Y + 15} width={22} height={3} rx={1} fill="#0f141a" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect key={i} x={X + 5} y={Y + 24 + i * 8} width={i === 2 ? 26 : 18 + ((i * 7) % 12)} height={2.5} rx={1} fill={i === 2 ? '#006ce0' : '#5f6b7a'} />
      ))}
      {/* header */}
      <rect x={X + 48} y={Y + 14} width={40} height={2} rx={1} fill="#9ba7b6" />
      <rect x={X + 48} y={Y + 20} width={56} height={5} rx={1} fill="#0f141a" />
      <rect x={X + 128} y={Y + 18} width={26} height={8} rx={4} fill="none" stroke="#006ce0" strokeWidth={1} />
      <rect x={X + 158} y={Y + 18} width={26} height={8} rx={4} fill="#006ce0" />
      {/* table */}
      <rect x={X + 48} y={Y + 31} width={136} height={70} rx={3} fill="#ffffff" stroke="#c6c6cd" strokeWidth={0.8} />
      <rect x={X + 48.5} y={Y + 31.5} width={135} height={8} rx={2.5} fill="#f6f6f9" />
      <g className="ui-select">
        <rect x={X + 48.5} y={Y + 40} width={135} height={8} fill="#f0fbff" />
        <rect x={X + 48.5} y={Y + 40} width={1.5} height={8} fill="#006ce0" />
      </g>
      {rows.map((i) => (
        <g key={i}>
          <rect x={X + 48.5} y={Y + 48 + i * 8} width={135} height={0.6} fill="#e9ebed" />
          <rect x={X + 54} y={Y + 42.5 + i * 8} width={3} height={3} rx={0.6} fill="none" stroke="#8c8c94" strokeWidth={0.6} />
          <rect x={X + 61} y={Y + 43 + i * 8} width={22 + ((i * 9) % 14)} height={2.5} rx={1} fill="#006ce0" />
          <circle cx={X + 140} cy={Y + 44.2 + i * 8} r={1.5} fill={i === 3 ? '#d91515' : i === 5 ? '#855900' : '#00802f'} />
          <rect x={X + 144} y={Y + 43} width={14} height={2.5} rx={1} fill="#5f6b7a" />
          <rect x={X + 164} y={Y + 43} width={14} height={2.5} rx={1} fill="#8c96a3" />
        </g>
      ))}
    </g>
  );
}

/* Prime Video: Kotlin in the IDE + a phone emulator playing a video app */
function Video() {
  const thumbs = ['#e15a5a', '#f2a541', '#5ab0e1', '#7b61ff', '#3ecf8e', '#e15aa8'];
  const px = X + 130;
  const py = Y + 6;
  return (
    <g>
      <rect x={X} y={Y} width={W} height={H} fill="#1e1f22" />
      <rect x={X} y={Y} width={W} height={7} fill="#2b2d30" />
      <rect x={X + 4} y={Y + 2} width={20} height={3} rx={1} fill="#cc7832" />
      <rect x={X + 27} y={Y + 2} width={16} height={3} rx={1} fill="#6f737a" />
      <rect x={X} y={Y + 7} width={8} height={H - 7} fill="#2b2d30" />
      <CodeLines x={X + 12} y={Y + 12} w={52} rows={13} colors={['#cc7832', '#9876aa', '#6a8759', '#ffc66d', '#a9b7c6']} seed={41} />
      {/* phone */}
      <rect x={px} y={py} width={52} height={96} rx={7} fill="#0a0a0a" stroke="#3c3f44" strokeWidth={1} />
      <rect x={px + 3} y={py + 6} width={46} height={84} rx={3} fill="#0f171e" />
      <g>
        <rect x={px + 3} y={py + 6} width={46} height={26} fill="#1a7fd6" />
        <rect className="ui-hero2" x={px + 3} y={py + 6} width={46} height={26} fill="#6b3fd1" />
        <path d={`M${px + 22} ${py + 14} L${px + 31} ${py + 19} L${px + 22} ${py + 24}Z`} fill="#ffffff" />
        <rect x={px + 6} y={py + 34} width={40} height={1.6} rx={0.8} fill="#33414d" />
        <rect className="ui-bar" x={px + 6} y={py + 34} width={24} height={1.6} rx={0.8} fill="#1a98ff" />
      </g>
      {[0, 1].map((row) => (
        <g key={row}>
          <rect x={px + 6} y={py + 40 + row * 22} width={16} height={2} rx={1} fill="#8197a4" />
          {[0, 1, 2].map((c) => (
            <rect key={c} x={px + 6 + c * 14} y={py + 44 + row * 22} width={12} height={15} rx={1.5} fill={thumbs[(row * 3 + c) % thumbs.length]} />
          ))}
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={px + 12 + i * 9} cy={py + 85} r={1.4} fill={i === 0 ? '#1a98ff' : '#5b6b77'} />
      ))}
    </g>
  );
}

/* Barclays: trading infrastructure dashboard */
function Trading() {
  const r = rng(7);
  const pts = Array.from({ length: 30 }, (_, i) => `${X + 8 + i * 6},${Y + 26 - r() * 14 - (i % 7 === 0 ? 4 : 0)}`).join(' ');
  return (
    <g>
      <rect x={X} y={Y} width={W} height={H} fill="#0b0f14" />
      {/* latency chart */}
      <rect x={X + 4} y={Y + 4} width={W - 8} height={30} rx={2} fill="#111821" stroke="#1f2a36" strokeWidth={0.6} />
      <rect x={X + 8} y={Y + 7} width={22} height={2.5} rx={1} fill="#8b98a5" />
      <rect x={X + 150} y={Y + 7} width={30} height={2.5} rx={1} fill="#3fb950" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={X + 8} y={Y + 14 + i * 6} width={W - 16} height={0.4} fill="#1f2a36" />
      ))}
      <polyline className="ui-draw" points={pts} fill="none" stroke="#3fb950" strokeWidth={1.2} />
      <rect x={X + 8} y={Y + 21} width={W - 16} height={0.6} fill="#f0883e" opacity={0.7} />
      {/* terminal */}
      <rect x={X + 4} y={Y + 38} width={58} height={64} rx={2} fill="#05080b" stroke="#1f2a36" strokeWidth={0.6} />
      <svg x={X + 6} y={Y + 41} width={54} height={58} overflow="hidden">
        <CodeLines x={0} y={0} w={52} rows={10} colors={['#3fb950', '#3fb950', '#8b98a5', '#58a6ff']} seed={13} step={6} scroll />
      </svg>
      {/* host health grid */}
      <rect x={X + 128} y={Y + 38} width={56} height={30} rx={2} fill="#111821" stroke="#1f2a36" strokeWidth={0.6} />
      {Array.from({ length: 24 }, (_, i) => {
        const bad = i === 9 || i === 17;
        return <rect key={i} className={bad ? 'ui-blink' : undefined} x={X + 132 + (i % 8) * 6.4} y={Y + 42 + Math.floor(i / 8) * 8} width={5} height={6} rx={1} fill={bad ? '#f0883e' : '#238636'} />;
      })}
      {/* order book */}
      <rect x={X + 128} y={Y + 72} width={56} height={30} rx={2} fill="#111821" stroke="#1f2a36" strokeWidth={0.6} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          className="ui-bar"
          style={{ animationDelay: `${-i * 0.37}s` }}
          x={X + 131}
          y={Y + 75 + i * 4.4}
          width={14 + ((i * 13) % 34)}
          height={3}
          rx={1}
          fill={i < 3 ? '#da3633' : '#238636'}
        />
      ))}
    </g>
  );
}

/* CU-ICAR: robot map viewer with point cloud and a moving robot */
function Robotics() {
  const r = rng(99);
  const dots = Array.from({ length: 90 }, () => [X + 48 + r() * 136, Y + 12 + r() * 90, r()]);
  const route = `M${X + 60} ${Y + 92} L${X + 60} ${Y + 30} L${X + 120} ${Y + 22} L${X + 172} ${Y + 30} L${X + 172} ${Y + 90} L${X + 140} ${Y + 96} Z`;
  return (
    <g>
      <rect x={X} y={Y} width={W} height={H} fill="#12161b" />
      <rect x={X} y={Y} width={W} height={8} fill="#1d232b" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={X + 4 + i * 18} y={Y + 2.5} width={14} height={3} rx={1} fill={i === 1 ? '#ffd43b' : '#56606c'} />
      ))}
      {/* layers panel */}
      <rect x={X} y={Y + 8} width={40} height={H - 8} fill="#181d23" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i}>
          <rect x={X + 4} y={Y + 14 + i * 9} width={4} height={4} rx={1} fill={i < 3 ? '#4dabf7' : '#3a434d'} />
          <rect x={X + 11} y={Y + 15 + i * 9} width={20} height={2.5} rx={1} fill="#8a96a3" />
        </g>
      ))}
      {/* floor plan */}
      <path d={`M${X + 48} ${Y + 14} H${X + 184} V${Y + 102} H${X + 48}Z M${X + 100} ${Y + 14} V${Y + 50} M${X + 140} ${Y + 60} H${X + 184}`} fill="none" stroke="#9aa5b1" strokeWidth={1} />
      {dots.map(([x, y, c], i) => (
        <circle key={i} cx={x} cy={y} r={0.8} fill={c < 0.33 ? '#4dabf7' : c < 0.66 ? '#ffd43b' : '#b392f0'} opacity={0.75} />
      ))}
      <path d={route} fill="none" stroke="#3bc9db" strokeWidth={0.8} strokeDasharray="3 2" />
      <circle r={3.2} fill="#ff922b" stroke="#fff" strokeWidth={0.8}>
        <animateMotion dur="12s" repeatCount="indefinite" path={route} />
      </circle>
    </g>
  );
}

/* Accenture: CRM record page */
function Crm() {
  const steps = [0, 1, 2, 3, 4];
  return (
    <g>
      <rect x={X} y={Y} width={W} height={H} fill="#f3f3f3" />
      <rect x={X} y={Y} width={W} height={9} fill="#ffffff" />
      <rect x={X + 4} y={Y + 2} width={5} height={5} rx={1} fill="#0176d3" />
      <rect x={X + 66} y={Y + 2.5} width={56} height={4} rx={2} fill="#ecebea" />
      <rect x={X} y={Y + 9} width={W} height={6} fill="#ffffff" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={X + 6 + i * 20} y={Y + 11} width={14} height={2} rx={1} fill={i === 1 ? '#0176d3' : '#706e6b'} />
      ))}
      <rect x={X} y={Y + 15} width={W} height={0.6} fill="#dddbda" />
      {/* record header */}
      <rect x={X + 4} y={Y + 18} width={W - 8} height={14} rx={2} fill="#ffffff" />
      <rect x={X + 7} y={Y + 21} width={8} height={8} rx={1.5} fill="#06a59a" />
      <rect x={X + 18} y={Y + 21} width={20} height={2} rx={1} fill="#706e6b" />
      <rect x={X + 18} y={Y + 25} width={36} height={3.5} rx={1} fill="#181818" />
      <rect x={X + 140} y={Y + 21} width={20} height={7} rx={2} fill="#ffffff" stroke="#c9c9c9" strokeWidth={0.6} />
      <rect x={X + 162} y={Y + 21} width={20} height={7} rx={2} fill="#0176d3" />
      {/* path chevrons */}
      {steps.map((i) => {
        const x = X + 4 + i * 36;
        const fill = i < 2 ? '#2e844a' : i === 2 ? '#0176d3' : '#e5e5e5';
        return <path key={i} className={i === 2 ? 'ui-pulse' : undefined} d={`M${x} ${Y + 36} h32 l4 4 l-4 4 h-32 l4 -4z`} fill={fill} />;
      })}
      {/* details card */}
      <rect x={X + 4} y={Y + 50} width={58} height={52} rx={2} fill="#ffffff" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={X + 8} y={Y + 55 + i * 9} width={16} height={2} rx={1} fill="#706e6b" />
          <rect x={X + 8} y={Y + 58.5 + i * 9} width={26 + ((i * 7) % 18)} height={2.5} rx={1} fill="#181818" />
        </g>
      ))}
      {/* related lists */}
      <rect x={X + 128} y={Y + 50} width={56} height={52} rx={2} fill="#ffffff" />
      <rect x={X + 132} y={Y + 54} width={24} height={3} rx={1} fill="#181818" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={X + 132} y={Y + 62 + i * 9} width={6} height={7} rx={1} fill={i % 2 ? '#fe9339' : '#0176d3'} />
          <rect x={X + 141} y={Y + 63 + i * 9} width={30} height={2.5} rx={1} fill="#0176d3" />
          <rect x={X + 141} y={Y + 66.5 + i * 9} width={18} height={2} rx={1} fill="#706e6b" />
        </g>
      ))}
    </g>
  );
}

/* Education: a notebook with code cells and a chart */
function Notebook() {
  const bars = [18, 30, 24, 40, 34, 46, 38];
  return (
    <g>
      <rect x={X} y={Y} width={W} height={H} fill="#ffffff" />
      <rect x={X} y={Y} width={W} height={8} fill="#f5f5f5" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={X + 4 + i * 10} y={Y + 2.5} width={6} height={3} rx={1} fill="#9e9e9e" />
      ))}
      {[0, 1].map((c) => (
        <g key={c}>
          <rect x={X + 4} y={Y + 13 + c * 46} width={4} height={3} rx={1} fill="#303f9f" />
          <rect x={X + 11} y={Y + 11 + c * 46} width={52} height={20} rx={1.5} fill="#f7f7f7" stroke="#e0e0e0" strokeWidth={0.6} />
          <rect x={X + 11} y={Y + 11 + c * 46} width={1.5} height={20} fill="#42a5f5" />
          <CodeLines x={X + 15} y={Y + 14 + c * 46} w={44} rows={3} colors={['#7b1fa2', '#2e7d32', '#1565c0', '#424242']} seed={21 + c} step={5.5} />
        </g>
      ))}
      {/* chart output */}
      <rect x={X + 124} y={Y + 12} width={60} height={46} rx={1.5} fill="#ffffff" stroke="#e0e0e0" strokeWidth={0.6} />
      <path d={`M${X + 130} ${Y + 16} V${Y + 52} H${X + 180}`} fill="none" stroke="#9e9e9e" strokeWidth={0.6} />
      {bars.map((h, i) => (
        <rect key={i} className="ui-grow" style={{ animationDelay: `${i * 0.15}s` }} x={X + 133 + i * 6.6} y={Y + 52 - h * 0.75} width={4.6} height={h * 0.75} fill={i === 5 ? '#f56600' : '#42a5f5'} />
      ))}
      <rect x={X + 124} y={Y + 64} width={60} height={38} rx={1.5} fill="#fafafa" stroke="#e0e0e0" strokeWidth={0.6} />
      <polyline className="ui-draw" points={`${X + 128},${Y + 96} ${X + 140},${Y + 88} ${X + 150},${Y + 90} ${X + 160},${Y + 78} ${X + 170},${Y + 74} ${X + 180},${Y + 68}`} fill="none" stroke="#f56600" strokeWidth={1.2} />
    </g>
  );
}

const SCREENS = { console: Console, video: Video, trading: Trading, robotics: Robotics, crm: Crm, notebook: Notebook };

export default function Screen({ type }) {
  const Ui = SCREENS[type] || Console;
  return (
    <g className="screen-ui" key={type}>
      <Ui />
    </g>
  );
}
