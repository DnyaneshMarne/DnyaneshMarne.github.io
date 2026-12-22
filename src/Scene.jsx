import { useEffect, useMemo, useRef } from 'react';
import { createSky, PALETTE } from './skyEngine';
import Skyline from './Skyline';

// The room is drawn in an 800x600 box. The window opening is at
// x 150..650, y 60..390, and the live sky sits behind that hole.

const CODE_COLORS = {
  tsx: ['#c792ea', '#82aaff', '#c3e88d', '#89ddff', '#f78c6c'],
  kotlin: ['#cc7832', '#9876aa', '#6a8759', '#ffc66d', '#a9b7c6'],
  shell: ['#7ee787', '#7ee787', '#a5d6ff', '#e6edf3', '#7ee787'],
  python: ['#ffd43b', '#79b8ff', '#b392f0', '#9ecbff', '#e1e4e8'],
  apex: ['#4fc1ff', '#9cdcfe', '#ce9178', '#4ec9b0', '#dcdcaa'],
};

function codeLines(seed) {
  let s = seed;
  const r = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  const lines = [];
  let indent = 0;
  for (let i = 0; i < 12; i++) {
    const segs = [];
    let x = 460 + indent * 9;
    const n = 1 + Math.floor(r() * 3);
    for (let j = 0; j < n; j++) {
      const w = 10 + r() * 34;
      if (x + w > 600) break;
      segs.push({ x, w, c: Math.floor(r() * 5) });
      x += w + 4;
    }
    lines.push(segs);
    indent = Math.max(0, Math.min(3, indent + (r() < 0.35 ? 1 : r() < 0.5 ? -1 : 0)));
  }
  return lines;
}

const DROPS = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: ((i * 13) % 50) / 10,
  dur: 2.5 + ((i * 7) % 20) / 10,
}));

export default function Scene({ kind, isDay, skyline, screen = 'tsx', animate }) {
  const backRef = useRef(null);
  const frontRef = useRef(null);
  const skies = useRef([]);

  useEffect(() => {
    skies.current = [createSky(backRef.current, 'back'), createSky(frontRef.current, 'front')];
    skies.current.forEach((s) => {
      s.set({ kind, isDay, animate });
      s.start();
    });
    return () => skies.current.forEach((s) => s.destroy());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    skies.current.forEach((s) => s.set({ kind, isDay, animate }));
  }, [kind, isDay, animate]);

  const [top, bottom] = (PALETTE[kind] || PALETTE.clear)[isDay ? 'day' : 'night'];
  const lines = useMemo(() => codeLines(screen.length * 977 + 13), [screen]);
  const colors = CODE_COLORS[screen] || CODE_COLORS.tsx;
  const wet = kind === 'rain' || kind === 'drizzle' || kind === 'thunder';

  return (
    <div
      className={`scene ${isDay ? 'day' : 'night'} sky-${kind} ${animate ? '' : 'paused'}`}
      style={{ '--sky-top': top, '--sky-bottom': bottom }}
    >
      <div className="window-view">
        <div className="sky-gradient" />
        <canvas ref={backRef} className="sky-canvas" />
        <Skyline key={skyline} type={skyline} />
        <canvas ref={frontRef} className="sky-canvas" />
        <div className={`glass ${wet ? 'wet' : ''}`}>
          {DROPS.map((d, i) => (
            <span key={i} style={{ left: `${d.left}%`, animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s` }} />
          ))}
        </div>
      </div>

      <svg className="room" viewBox="0 0 800 600" aria-hidden="true">
        <defs>
          <radialGradient id="screenGlow" cx="530" cy="380" r="260" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#7fb4ff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#7fb4ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lampGlow" cx="110" cy="420" r="220" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffcf7a" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
          </radialGradient>
          <clipPath id="screenClip">
            <rect x="452" y="322" width="156" height="100" rx="2" />
          </clipPath>
        </defs>

        {/* wall with window opening */}
        <path className="wall" fillRule="evenodd" d="M0 0H800V600H0Z M150 60V390H650V60Z" />
        <rect className="floor" x="0" y="520" width="800" height="80" />

        {/* frame */}
        <rect className="frame-line" x="143" y="53" width="514" height="344" rx="3" fill="none" strokeWidth="14" />
        <rect className="frame" x="396" y="60" width="8" height="330" />
        <rect className="sill" x="124" y="392" width="552" height="14" rx="3" />

        {/* plant on sill */}
        <g transform="translate(196 392)">
          <g className="sway-slow leaves">
            <path d="M0 -20 C-30 -40 -34 -70 -20 -84 C-14 -60 -6 -44 0 -20Z" />
            <path d="M0 -20 C26 -36 36 -64 24 -80 C16 -58 8 -42 0 -20Z" />
            <path d="M0 -20 C-6 -52 2 -84 10 -96 C12 -70 8 -46 0 -20Z" />
            <path d="M0 -20 C-40 -24 -52 -44 -50 -56 C-34 -44 -18 -34 0 -20Z" />
          </g>
          <path className="pot" d="M-16 -22 H16 L12 0 H-12Z" />
        </g>
        {/* books on sill */}
        <g transform="translate(560 392)">
          <rect className="book1" x="0" y="-30" width="10" height="30" />
          <rect className="book2" x="11" y="-26" width="8" height="26" />
          <rect className="book3" x="20" y="-28" width="12" height="28" transform="rotate(12 26 0)" />
        </g>

        {/* night lighting */}
        <rect className="night-only" x="0" y="0" width="800" height="600" fill="url(#lampGlow)" />
        <rect className="night-only" x="0" y="0" width="800" height="600" fill="url(#screenGlow)" />

        {/* chair */}
        <rect className="chair" x="212" y="368" width="20" height="110" rx="9" />

        {/* person, behind the desk, facing the monitor */}
        <g className="person">
          <path className="hood-back" d="M248 400 C244 380 260 370 278 376 L278 398Z" />
          <path className="torso hoodie" d="M238 480 C234 434 244 398 272 390 L300 390 C320 396 330 424 330 480Z" />
          <rect className="skin" x="276" y="370" width="14" height="22" />
          <g className="head">
            <ellipse className="skin" cx="286" cy="349" rx="24" ry="27" />
            <path className="skin" d="M308 345 L315 354 L308 357Z" />
            <ellipse className="eye" cx="300" cy="345" rx="1.8" ry="2" />
            <path className="hair" d="M262 356 C254 322 284 310 304 324 C312 330 312 338 308 342 C298 334 284 334 276 342 C272 348 270 358 266 364Z" />
            <path className="phones-band" d="M266 350 C262 320 296 312 304 330" fill="none" strokeWidth="5" />
            <ellipse className="phones" cx="276" cy="354" rx="8" ry="10" />
          </g>
          <path className="hoodie-dark" d="M296 396 C314 398 324 420 324 450 L310 458 C306 432 300 418 288 410Z" />
        </g>

        {/* desk */}
        <rect className="desk" x="40" y="468" width="720" height="14" rx="3" />
        <rect className="desk-front" x="44" y="482" width="712" height="10" />
        <rect className="desk-front" x="70" y="492" width="14" height="108" />
        <rect className="desk-front" x="716" y="492" width="14" height="108" />

        {/* lamp */}
        <g className="lamp">
          <rect x="92" y="462" width="40" height="6" rx="2" />
          <path d="M110 462 L100 410 L140 380" fill="none" strokeWidth="4" />
          <path d="M128 372 L160 380 L150 400 Z" />
        </g>
        <path className="night-only lamp-cone" d="M155 392 L210 468 L120 468Z" />

        {/* monitor */}
        <rect className="monitor" x="522" y="428" width="12" height="40" />
        <rect className="monitor" x="500" y="462" width="56" height="6" rx="2" />
        <rect className="monitor" x="444" y="314" width="172" height="116" rx="6" />
        <rect className={`screen screen-${screen}`} x="452" y="322" width="156" height="100" rx="2" />
        <g clipPath="url(#screenClip)">
          <g className="code-scroll">
            {[0, 1].map((rep) =>
              lines.map((segs, i) =>
                segs.map((sg, j) => (
                  <rect
                    key={`${rep}-${i}-${j}`}
                    x={sg.x}
                    y={330 + (rep * 12 + i) * 9}
                    width={sg.w}
                    height={4}
                    rx={2}
                    fill={colors[sg.c]}
                  />
                ))
              )
            )}
          </g>
          <rect className="cursor" x="460" y="410" width="6" height="7" fill={colors[0]} />
        </g>

        {/* keyboard, mug, arms */}
        <rect className="keyboard" x="356" y="461" width="84" height="7" rx="2" />
        <g transform="translate(660 436)">
          <path className="steam" d="M8 -6 C2 -16 14 -22 8 -34" fill="none" strokeWidth="2.5" />
          <path className="steam s2" d="M16 -6 C10 -16 22 -22 16 -34" fill="none" strokeWidth="2.5" />
          <rect className="mug" x="0" y="0" width="26" height="32" rx="4" />
          <path className="mug-handle" d="M26 8 C36 8 36 24 26 24" fill="none" strokeWidth="4" />
        </g>
        <path className="hoodie" d="M308 446 L370 455 L368 466 L304 460Z" />
        <ellipse className="skin-dark hand-b" cx="392" cy="460" rx="8" ry="4.5" />
        <ellipse className="skin hand-a" cx="374" cy="461" rx="8" ry="5" />
      </svg>
    </div>
  );
}
