import { useEffect, useMemo, useRef, useState } from 'react';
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
    let x = 316 + indent * 9;
    const n = 1 + Math.floor(r() * 3);
    for (let j = 0; j < n; j++) {
      const w = 10 + r() * 34;
      if (x + w > 486) break;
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

export default function Scene({ kind, isDay, skyline, screen = 'tsx', animate: wantMotion, label }) {
  const rootRef = useRef(null);
  const [onScreen, setOnScreen] = useState(true);
  // stop drawing when the scene is scrolled out of view
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(rootRef.current);
    return () => io.disconnect();
  }, []);
  const animate = wantMotion && onScreen;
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
      ref={rootRef}
      role="img"
      aria-label={label}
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
          <radialGradient id="screenGlow" cx="400" cy="400" r="260" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#7fb4ff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#7fb4ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lampGlow" cx="640" cy="430" r="230" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffcf7a" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
          </radialGradient>
          <clipPath id="screenClip">
            <rect x="306" y="336" width="188" height="106" rx="2" />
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

        {/* mug */}
        <g transform="translate(196 438)">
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

        {/* monitor, centred in front of the person */}
        <rect className="monitor" x="394" y="446" width="12" height="24" />
        <rect className="monitor" x="368" y="465" width="64" height="6" rx="2" />
        <rect className="monitor" x="298" y="328" width="204" height="122" rx="6" />
        <rect className={`screen screen-${screen}`} x="306" y="336" width="188" height="106" rx="2" />
        <g clipPath="url(#screenClip)">
          <g className="code-scroll">
            {[0, 1].map((rep) =>
              lines.map((segs, i) =>
                segs.map((sg, j) => (
                  <rect
                    key={`${rep}-${i}-${j}`}
                    x={sg.x}
                    y={344 + (rep * 12 + i) * 8}
                    width={sg.w}
                    height={3.5}
                    rx={1.75}
                    fill={colors[sg.c]}
                  />
                ))
              )
            )}
          </g>
          <rect className="cursor" x="316" y="430" width="5" height="6" fill={colors[0]} />
        </g>
        <ellipse className="mouse" cx="490" cy="468" rx="9" ry="4.5" />

        {/* person, seen from behind, facing the screen and the window */}
        <g className="person">
          {/* body narrowed around the centre line for a leaner build */}
          <g transform="translate(400 0) scale(0.84 1) translate(-400 0)">
          {/* elbows out to the sides */}
          <path className="hoodie-dark" d="M352 462 C326 474 314 500 316 528 L334 530 C334 508 340 490 358 478Z" />
          <path className="hoodie-dark" d="M448 462 C474 474 486 500 484 526 L466 528 C466 508 460 490 442 478Z" />
          {/* right forearm reaching for the mouse */}
          <path className="hoodie" d="M466 524 L496 470 L509 476 L482 530Z" />
          <ellipse className="skin hand-mouse" cx="505" cy="467" rx="7.5" ry="4.5" />

          <path className="torso hoodie" d="M318 600 C314 530 322 480 350 462 C366 452 434 452 450 462 C478 480 486 530 482 600Z" />
          <path className="hoodie-light" d="M350 462 C330 478 322 520 322 600 H334 C334 530 338 492 356 470Z" />
          <path className="seam" d="M400 492 V600" fill="none" strokeWidth="1.5" />
          {/* hood lying on the back */}
          <path className="hoodie-dark" d="M364 458 C362 498 438 498 436 458 C426 446 374 446 364 458Z" />
          <path className="hood-inner" d="M374 460 C374 484 426 484 426 460 C418 454 382 454 374 460Z" />

          <rect className="skin-dark" x="387" y="418" width="26" height="40" rx="8" />
          </g>
          <g className="head">
            <ellipse className="skin" cx="371" cy="404" rx="5" ry="8" />
            <ellipse className="skin" cx="429" cy="404" rx="5" ry="8" />
            <path className="hair" d="M371 400 C369 364 384 362 400 362 C416 362 431 364 429 400 C430 414 422 426 412 430 C404 426 396 426 388 430 C378 426 370 414 371 400Z" />
            <path className="hair-light" d="M382 372 C390 366 404 365 414 369" fill="none" strokeWidth="3" />
            <path className="hair-strand" d="M392 380 C390 394 392 408 396 420 M406 382 C408 396 407 410 404 422" fill="none" strokeWidth="1.5" />
            <path className="phones-band" d="M368 398 C366 354 434 354 432 398" fill="none" strokeWidth="6" />
            <ellipse className="phones" cx="368" cy="402" rx="8" ry="12" />
            <ellipse className="phones" cx="432" cy="402" rx="8" ry="12" />
          </g>

          {/* office chair back */}
          <rect className="chair" x="344" y="506" width="112" height="86" rx="20" />
          <rect className="chair-light" x="354" y="514" width="92" height="6" rx="3" />
          <rect className="chair" x="394" y="590" width="12" height="10" />
        </g>
      </svg>
    </div>
  );
}
