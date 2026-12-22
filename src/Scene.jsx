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
    let x = 436 + indent * 9;
    const n = 1 + Math.floor(r() * 3);
    for (let j = 0; j < n; j++) {
      const w = 10 + r() * 34;
      if (x + w > 588) break;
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
          <radialGradient id="screenGlow" cx="510" cy="400" r="240" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#7fb4ff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#7fb4ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lampGlow" cx="640" cy="430" r="230" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffcf7a" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
          </radialGradient>
          <clipPath id="screenClip">
            <rect x="428" y="352" width="164" height="88" rx="2" />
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
        <g transform="translate(186 392)">
          <g className="sway-slow leaves">
            <path d="M0 -20 C-30 -40 -34 -70 -20 -84 C-14 -60 -6 -44 0 -20Z" />
            <path d="M0 -20 C26 -36 36 -64 24 -80 C16 -58 8 -42 0 -20Z" />
            <path d="M0 -20 C-6 -52 2 -84 10 -96 C12 -70 8 -46 0 -20Z" />
            <path d="M0 -20 C-40 -24 -52 -44 -50 -56 C-34 -44 -18 -34 0 -20Z" />
          </g>
          <path className="pot" d="M-16 -22 H16 L12 0 H-12Z" />
        </g>
        {/* books on sill */}
        <g transform="translate(232 392)">
          <rect className="book1" x="0" y="-30" width="10" height="30" />
          <rect className="book2" x="11" y="-26" width="8" height="26" />
          <rect className="book3" x="20" y="-28" width="12" height="28" transform="rotate(12 26 0)" />
        </g>

        {/* night lighting */}
        <rect className="night-only" x="0" y="0" width="800" height="600" fill="url(#lampGlow)" />
        <rect className="night-only" x="0" y="0" width="800" height="600" fill="url(#screenGlow)" />

        {/* desk, against the wall under the window */}
        <rect className="desk" x="110" y="470" width="580" height="12" rx="3" />
        <rect className="desk-front" x="114" y="482" width="572" height="9" />
        <rect className="desk-front" x="130" y="491" width="12" height="109" />
        <rect className="desk-front" x="658" y="491" width="12" height="109" />

        {/* monitor */}
        <rect className="monitor" x="505" y="446" width="10" height="24" />
        <rect className="monitor" x="482" y="466" width="56" height="5" rx="2" />
        <rect className="monitor" x="420" y="344" width="180" height="104" rx="5" />
        <rect className={`screen screen-${screen}`} x="428" y="352" width="164" height="88" rx="2" />
        <g clipPath="url(#screenClip)">
          <g className="code-scroll">
            {[0, 1].map((rep) =>
              lines.map((segs, i) =>
                segs.map((sg, j) => (
                  <rect
                    key={`${rep}-${i}-${j}`}
                    x={sg.x}
                    y={358 + (rep * 12 + i) * 8}
                    width={sg.w}
                    height={3.5}
                    rx={1.75}
                    fill={colors[sg.c]}
                  />
                ))
              )
            )}
          </g>
          <rect className="cursor" x="436" y="428" width="5" height="6" fill={colors[0]} />
        </g>
        <rect className="keyboard" x="392" y="463" width="92" height="6" rx="2" />

        {/* mug */}
        <g transform="translate(166 438)">
          <path className="steam" d="M8 -6 C2 -16 14 -22 8 -34" fill="none" strokeWidth="2.5" />
          <path className="steam s2" d="M16 -6 C10 -16 22 -22 16 -34" fill="none" strokeWidth="2.5" />
          <rect className="mug" x="0" y="0" width="26" height="32" rx="4" />
          <path className="mug-handle" d="M0 8 C-10 8 -10 24 0 24" fill="none" strokeWidth="4" />
        </g>

        {/* lamp */}
        <g className="lamp">
          <rect x="628" y="465" width="42" height="6" rx="2" />
          <path d="M650 465 L664 414 L632 392" fill="none" strokeWidth="4" />
          <path d="M620 384 L646 388 L632 408 Z" />
        </g>
        <path className="night-only lamp-cone" d="M634 400 L590 470 L676 470Z" />

        {/* person, seen from behind, facing the window and the screen */}
        <g className="person">
          <path className="torso hoodie" d="M250 600 C248 520 256 464 282 446 C298 438 362 438 378 446 C404 464 412 520 410 600Z" />
          <path className="hoodie-dark" d="M298 444 C298 476 362 476 362 444 C352 434 308 434 298 444Z" />
          <rect className="skin-dark" x="318" y="410" width="24" height="32" rx="6" />
          {/* left elbow (right arm reaches the keyboard) */}
          <path className="hoodie-dark" d="M284 448 C266 458 258 476 258 496 L272 498 C274 480 280 468 292 462Z" />
          <g transform="rotate(7 330 420)">
            <g className="head">
              <ellipse className="hair" cx="330" cy="384" rx="27" ry="30" />
              <path className="skin" d="M352 376 C362 390 360 404 350 412 C355 400 355 388 352 376Z" />
              <path className="hair" d="M306 404 C314 416 346 416 354 404 C346 420 314 420 306 404Z" />
              <path className="phones-band" d="M302 386 C300 346 360 346 358 386" fill="none" strokeWidth="6" />
              <ellipse className="phones" cx="302" cy="392" rx="7" ry="11" />
              <ellipse className="phones" cx="358" cy="392" rx="7" ry="11" />
            </g>
          </g>
          <path className="hoodie-dark" d="M376 448 C398 454 410 472 414 492 L398 496 C394 480 386 468 372 462Z" />
          <path className="hoodie" d="M398 494 L436 464 L446 471 L410 498Z" />
          <ellipse className="skin-dark hand-b" cx="424" cy="465" rx="6.5" ry="4" />
          <ellipse className="skin hand-a" cx="446" cy="467" rx="7" ry="4.2" />
          {/* office chair back */}
          <rect className="chair" x="262" y="500" width="136" height="92" rx="20" />
          <rect className="chair" x="324" y="590" width="12" height="10" />
        </g>
      </svg>
    </div>
  );
}
