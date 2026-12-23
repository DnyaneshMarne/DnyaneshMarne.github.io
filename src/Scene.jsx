import { useEffect, useRef, useState } from 'react';
import { createSky, PALETTE, GOLDEN } from './skyEngine';
import Skyline from './Skyline';
import Screen from './Screen';
import Light from './Light';
import { RoomDecor, SkyDecor } from './Decor';

// a plane crossing at night, birds on fine days (window coordinates 500x330)
function SkyTraffic({ isDay, kind }) {
  const fine = kind === 'clear' || kind === 'partly';
  if (isDay && !fine) return null;
  return (
    <svg className="sky-traffic" viewBox="0 0 500 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {isDay ? (
        <g className="birds">
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} transform={`translate(${i * 9 - (i % 2) * 4} ${60 + Math.abs(i - 2) * 5})`} d="M0 0 q3 -3 6 0 q3 -3 6 0" fill="none" strokeWidth="1.2" />
          ))}
        </g>
      ) : (
        <g className="plane">
          <circle className="plane-strobe" cx="0" cy="40" r="1.2" fill="#ffffff" />
          <circle className="plane-beacon" cx="-5" cy="41" r="1.1" fill="#ff4040" />
          <circle cx="3" cy="40.5" r="0.8" fill="#7dff9a" />
        </g>
      )}
    </svg>
  );
}

// The room is drawn in an 800x600 box. The window opening is at
// x 150..650, y 60..390, and the live sky sits behind that hole.

const DROPS = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: ((i * 13) % 50) / 10,
  dur: 2.5 + ((i * 7) % 20) / 10,
}));

export default function Scene({ kind, isDay, golden = false, localMin = null, sunrise = null, sunset = null, holiday = null, holidayLights = null, skyline, screen = 'console', animate: wantMotion, label }) {
  const rootRef = useRef(null);
  const [onScreen, setOnScreen] = useState(true);
  // stop drawing when the scene is scrolled out of view
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    io.observe(rootRef.current);
    return () => io.disconnect();
  }, []);
  const animate = wantMotion && onScreen;

  // remember the last city for ~1s so its skyline can fade out
  const [prevSkyline, setPrevSkyline] = useState(null);
  const lastSkyline = useRef(skyline);
  useEffect(() => {
    if (lastSkyline.current === skyline) return undefined;
    setPrevSkyline(lastSkyline.current);
    lastSkyline.current = skyline;
    const id = setTimeout(() => setPrevSkyline(null), 350);
    return () => clearTimeout(id);
  }, [skyline]);
  const backRef = useRef(null);
  const frontRef = useRef(null);
  const skies = useRef([]);

  useEffect(() => {
    skies.current = [createSky(backRef.current, 'back'), createSky(frontRef.current, 'front')];
    skies.current.forEach((s) => {
      s.set({ kind, isDay, golden, animate });
      s.start();
    });
    return () => skies.current.forEach((s) => s.destroy());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    skies.current.forEach((s) => s.set({ kind, isDay, golden, animate }));
  }, [kind, isDay, golden, animate]);

  const [top, bottom] = golden && GOLDEN[kind] ? GOLDEN[kind] : (PALETTE[kind] || PALETTE.clear)[isDay ? 'day' : 'night'];
  const mins = localMin ?? 0;
  const hourDeg = ((mins / 60) % 12) * 30;
  const minDeg = (mins % 60) * 6;
  const secDelay = -((mins * 60) % 60);
  const wet = kind === 'rain' || kind === 'drizzle' || kind === 'thunder';

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={label}
      className={`scene ${isDay ? 'day' : 'night'} sky-${kind} ${golden ? 'golden' : ''} ${animate ? '' : 'paused'}`}
      style={{ '--sky-top': top, '--sky-bottom': bottom }}
    >
      <div className="window-view">
        <div className="sky-gradient" />
        <canvas ref={backRef} className="sky-canvas" />
        {prevSkyline && prevSkyline !== skyline && <Skyline key={`old-${prevSkyline}`} type={prevSkyline} holiday={holidayLights} leaving />}
        <Skyline key={skyline} type={skyline} holiday={holidayLights} />
        <SkyTraffic isDay={isDay} kind={kind} />
        {holiday && (
          <svg className="sky-decor" viewBox="0 0 500 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <SkyDecor holiday={holiday} isDay={isDay} />
          </svg>
        )}
        <canvas ref={frontRef} className="sky-canvas" />
        <div className="glass-sheen" />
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
            <rect x="272" y="306" width="256" height="140" rx="2" />
          </clipPath>
        </defs>

        {/* wall with window opening */}
        <path className="wall" fillRule="evenodd" d="M0 0H800V600H0Z M150 60V390H650V60Z" />
        <rect className="floor" x="0" y="520" width="800" height="80" />

        {/* wall clock showing the city's local time */}
        {localMin != null && (
          <g className="clock-wall" transform="translate(72 170)">
            <circle className="clock-rim" r="31" />
            <circle className="clock-face" r="27" />
            {Array.from({ length: 12 }, (_, i) => (
              <rect key={i} className="clock-tick" x="-1" y="-24" width="2" height={i % 3 ? 4 : 7} transform={`rotate(${i * 30})`} />
            ))}
            <rect className="clock-hand" x="-1.8" y="-14" width="3.6" height="17" rx="1.8" transform={`rotate(${hourDeg})`} />
            <rect className="clock-hand" x="-1.2" y="-21" width="2.4" height="24" rx="1.2" transform={`rotate(${minDeg})`} />
            <g transform="rotate(0)">
              <rect className="clock-sec" x="-0.5" y="-22" width="1" height="26" style={{ animationDelay: `${secDelay}s` }} />
            </g>
            <circle className="clock-pin" r="2.4" />
          </g>
        )}

        {/* frame */}
        <rect className="frame-line" x="143" y="53" width="514" height="344" rx="3" fill="none" strokeWidth="14" />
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

        <RoomDecor holiday={holiday} />

        {/* night lighting */}
        <rect className="night-only" x="0" y="0" width="800" height="600" fill="url(#lampGlow)" />
        <rect className="night-only" x="0" y="0" width="800" height="600" fill="url(#screenGlow)" />

        {/* the desk setup sits a little further back so the city stays clear */}
        <g transform="translate(400 600) scale(0.8) translate(-400 -600)">
        {/* desk, against the wall under the window */}
        <rect className="desk" x="110" y="470" width="580" height="12" rx="3" />
        <rect className="desk-front" x="114" y="482" width="572" height="9" />
        <rect className="desk-front" x="130" y="491" width="12" height="109" />
        <rect className="desk-front" x="658" y="491" width="12" height="109" />

        {/* soft contact shadows */}
        <g className="contact-shadow">
          <ellipse cx="209" cy="470.5" rx="17" ry="2.5" />
          <ellipse cx="400" cy="470.5" rx="40" ry="3" />
          <ellipse cx="649" cy="471" rx="26" ry="2.5" />
          <ellipse cx="400" cy="598" rx="96" ry="8" />
        </g>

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
        <rect className="monitor" x="394" y="452" width="12" height="18" />
        <rect className="monitor" x="368" y="465" width="64" height="6" rx="2" />
        <rect className="monitor" x="264" y="298" width="272" height="156" rx="7" />
        <g clipPath="url(#screenClip)">
          <g transform="translate(272 306) scale(1.3617 1.3208) translate(-306 -336)">
            <Screen type={screen} />
          </g>
        </g>
        <path className="glass-sheen-monitor" d="M272 306 H340 L300 446 H272Z" />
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
        </g>
        <Light kind={kind} isDay={isDay} golden={golden} localMin={localMin} sunrise={sunrise} sunset={sunset} />
      </svg>
    </div>
  );
}
