// Canvas weather renderer. No dependencies.
// Particle counts ease toward the target for the current kind, so switching
// weather blends instead of snapping.

const CONFIG = {
  clear: { clouds: 0, rain: 0, snow: 0, fog: 0, sun: 1, shade: 1 },
  partly: { clouds: 5, rain: 0, snow: 0, fog: 0, sun: 1, shade: 1 },
  cloudy: { clouds: 7, rain: 0, snow: 0, fog: 0, sun: 0, shade: 0.82 },
  fog: { clouds: 2, rain: 0, snow: 0, fog: 0.5, sun: 0, shade: 0.9 },
  drizzle: { clouds: 9, rain: 140, snow: 0, fog: 0.08, sun: 0, shade: 0.68, len: 10, speed: 650 },
  rain: { clouds: 11, rain: 420, snow: 0, fog: 0, sun: 0, shade: 0.52, len: 20, speed: 1100 },
  snow: { clouds: 7, rain: 0, snow: 220, fog: 0, sun: 0, shade: 0.9 },
  thunder: { clouds: 13, rain: 520, snow: 0, fog: 0, sun: 0, shade: 0.34, len: 24, speed: 1400, lightning: true },
};

const rand = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;

function makeCloudSprite(shade, night) {
  const w = 420;
  const h = 200;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  const base = night ? 150 * shade + 20 : 255 * shade;
  const rgb = `${Math.round(base)},${Math.round(base + (night ? 8 : 2))},${Math.round(base + (night ? 22 : 8))}`;
  const puffs = 9 + Math.floor(Math.random() * 6);
  for (let i = 0; i < puffs; i++) {
    const r = rand(45, 85);
    const x = rand(r, w - r);
    const y = rand(Math.max(r, h * 0.45), h - r);
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${rgb},0.85)`);
    grad.addColorStop(0.6, `rgba(${rgb},0.45)`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

function makeFogSprite() {
  const c = document.createElement('canvas');
  c.width = 900;
  c.height = 260;
  const g = c.getContext('2d');
  for (let i = 0; i < 40; i++) {
    const r = rand(60, 140);
    const x = rand(0, 900);
    const y = rand(80, 180);
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(235,238,242,0.22)');
    grad.addColorStop(1, 'rgba(235,238,242,0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
}

export function createSky(canvas, layer = 'all') {
  const back = layer !== 'front';
  const front = layer !== 'back';
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let dpr = 1;
  let kind = 'clear';
  let isDay = true;
  let t = 0;

  const clouds = [];
  const drops = [];
  const flakes = [];
  const stars = [];
  const spriteCache = new Map();
  const fogSprite = makeFogSprite();
  const fogBands = [0.55, 0.78, 0.95].map((y, i) => ({ y, x: rand(0, 1), speed: 6 + i * 5 }));

  let sunA = 0;
  let golden = false;
  let goldA = 0;
  let starA = 0;
  let fogA = 0;
  let flash = 0;
  let bolt = null;
  let lastSlot = Math.floor(performance.now() / 6000);

  const area = () => (w * h) / (1440 * 900);

  function sprite(shade, night) {
    const key = `${shade.toFixed(1)}-${night}-${Math.floor(Math.random() * 4)}`;
    if (!spriteCache.has(key)) spriteCache.set(key, makeCloudSprite(+shade.toFixed(1), night));
    return spriteCache.get(key);
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars.length = 0;
    const n = Math.round(140 * Math.max(area(), 0.4));
    for (let i = 0; i < n; i++) {
      stars.push({ x: rand(0, w), y: rand(0, h * 0.65), r: rand(0.4, 1.5), p: rand(0, 6.28) });
    }
  }

  const cfg = () => CONFIG[kind] || CONFIG.clear;
  const shadeKey = () => `${cfg().shade.toFixed(1)}-${!isDay}`;

  function newCloud(onscreen) {
    const c = cfg();
    const scale = rand(0.7, 1.6) * Math.min(1, w / 900 + 0.3);
    return {
      img: sprite(c.shade, !isDay),
      key: shadeKey(),
      x: onscreen ? rand(-200, w) : -420 * scale - rand(0, 300),
      y: rand(-60, h * 0.28),
      s: scale,
      v: rand(8, 22) * (kind === 'thunder' ? 2 : 1),
      a: onscreen ? 1 : 0,
      dying: false,
    };
  }

  const newDrop = (top) => {
    const c = cfg();
    return { x: rand(-100, w + 50), y: top ? rand(-h, 0) : rand(-20, h), len: (c.len || 16) * rand(0.7, 1.3), v: (c.speed || 900) * rand(0.8, 1.2) };
  };

  const newFlake = (top) => ({ x: rand(0, w), y: top ? rand(-40, -5) : rand(0, h), r: rand(1, 3.6), v: rand(30, 90), p: rand(0, 6.28) });

  function update(dt, instant) {
    const c = cfg();
    const ease = instant ? 1 : Math.min(1, dt * 1.2);
    sunA = lerp(sunA, isDay ? c.sun : 0, ease);
    goldA = lerp(goldA, golden ? 1 : 0, ease);
    starA = lerp(starA, !isDay ? (c.sun ? 1 : c.clouds < 9 ? 0.25 : 0) : 0, ease);
    fogA = lerp(fogA, c.fog, ease);

    // clouds
    const key = shadeKey();
    let live = 0;
    for (const cl of clouds) {
      if (cl.key !== key) cl.dying = true;
      if (!cl.dying) live++;
    }
    for (const cl of clouds) {
      if (!cl.dying && live > c.clouds) {
        cl.dying = true;
        live--;
      }
    }
    while (live < c.clouds) {
      clouds.push(newCloud(instant || clouds.length < c.clouds / 2));
      live++;
    }
    for (let i = clouds.length - 1; i >= 0; i--) {
      const cl = clouds[i];
      cl.x += cl.v * dt;
      cl.a = instant ? (cl.dying ? 0 : 1) : Math.max(0, Math.min(1, cl.a + (cl.dying ? -dt * 0.6 : dt * 0.5)));
      if (cl.x > w + 40) {
        if (cl.dying) cl.a = 0;
        else Object.assign(cl, newCloud(false), { a: 1 });
      }
      if (cl.dying && cl.a <= 0) clouds.splice(i, 1);
    }

    // rain
    const rainTarget = Math.round(c.rain * area());
    if (instant) {
      drops.length = 0;
      for (let i = 0; i < rainTarget; i++) drops.push(newDrop(false));
    } else {
      const add = Math.min(rainTarget - drops.length, Math.ceil(rainTarget * dt * 0.8));
      for (let i = 0; i < add; i++) drops.push(newDrop(true));
    }
    const wind = kind === 'thunder' ? 0.35 : 0.15;
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.y += d.v * dt;
      d.x += d.v * wind * dt;
      if (d.y > h) {
        if (drops.length > rainTarget) drops.splice(i, 1);
        else Object.assign(d, newDrop(true), { y: rand(-60, -5) });
      }
    }

    // snow
    const snowTarget = Math.round(c.snow * area());
    if (instant) {
      flakes.length = 0;
      for (let i = 0; i < snowTarget; i++) flakes.push(newFlake(false));
    } else {
      const add = Math.min(snowTarget - flakes.length, Math.ceil(snowTarget * dt * 0.5));
      for (let i = 0; i < add; i++) flakes.push(newFlake(true));
    }
    for (let i = flakes.length - 1; i >= 0; i--) {
      const f = flakes[i];
      f.y += f.v * dt;
      f.x += Math.sin(t * 0.9 + f.p) * 18 * dt;
      if (f.y > h + 5) {
        if (flakes.length > snowTarget) flakes.splice(i, 1);
        else Object.assign(f, newFlake(true));
      }
    }

    for (const b of fogBands) b.x = (b.x + (b.speed * dt) / Math.max(w, 1)) % 1;

    // lightning
    flash = Math.max(0, flash - dt * 2.5);
    if (bolt) bolt.life -= dt;
    if (bolt && bolt.life <= 0) bolt = null;
    if (c.lightning && !instant) {
      const slot = Math.floor(performance.now() / 6000);
      if (slot !== lastSlot) {
        lastSlot = slot;
        // both layers see the same slot; a cheap hash decides if this slot strikes
        if ((slot * 2654435761) % 5 < 3) {
          flash = 1;
          bolt = makeBolt(slot);
        }
      }
    }
  }

  function makeBolt(seed) {
    let s = seed % 2147483647 || 1;
    const r = (a, b) => {
      s = (s * 16807) % 2147483647;
      return a + (s / 2147483647) * (b - a);
    };
    const pts = [];
    let x = r(w * 0.15, w * 0.85);
    let y = 0;
    const end = r(h * 0.35, h * 0.6);
    while (y < end) {
      pts.push([x, y]);
      x += r(-25, 25);
      y += r(12, 30);
    }
    return { pts, life: 0.25 };
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);

    if (back && starA > 0.01) {
      for (const s of stars) {
        const a = starA * (0.55 + 0.45 * Math.sin(t * 1.6 + s.p));
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      // moon
      const mx = w * 0.82;
      const my = Math.max(90, h * 0.16);
      const glow = ctx.createRadialGradient(mx, my, 20, mx, my, 160);
      glow.addColorStop(0, `rgba(220,228,255,${0.35 * starA})`);
      glow.addColorStop(1, 'rgba(220,228,255,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(mx - 160, my - 160, 320, 320);
      ctx.fillStyle = `rgba(244,246,252,${starA})`;
      ctx.beginPath();
      ctx.arc(mx, my, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(200,206,222,${0.5 * starA})`;
      [[-8, -6, 6], [9, 7, 4], [4, -12, 3]].forEach(([dx, dy, r]) => {
        ctx.beginPath();
        ctx.arc(mx + dx, my + dy, r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (back && sunA > 0.01) {
      // near sunrise/sunset the sun sinks toward the horizon and warms up
      const sx = w * 0.82;
      const sy = lerp(Math.max(90, h * 0.16), h * 0.6, goldA);
      const mix = (a, b) => a.map((v, i) => Math.round(lerp(v, b[i], goldA))).join(',');
      const glow = ctx.createRadialGradient(sx, sy, 30, sx, sy, 320);
      glow.addColorStop(0, `rgba(${mix([255, 244, 200], [255, 190, 120])},${0.75 * sunA})`);
      glow.addColorStop(0.35, `rgba(${mix([255, 226, 150], [255, 140, 80])},${0.25 * sunA})`);
      glow.addColorStop(1, 'rgba(255,200,140,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(sx - 320, sy - 320, 640, 640);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(t * 0.05);
      ctx.fillStyle = `rgba(255,240,190,${0.12 * sunA})`;
      for (let i = 0; i < 12; i++) {
        ctx.rotate((Math.PI * 2) / 12);
        ctx.beginPath();
        ctx.moveTo(-10, 60);
        ctx.lineTo(10, 60);
        ctx.lineTo(0, 260);
        ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = `rgba(${mix([255, 248, 222], [255, 196, 120])},${sunA})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 46, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const cl of back ? clouds : []) {
      if (cl.a <= 0) continue;
      ctx.globalAlpha = cl.a;
      ctx.drawImage(cl.img, cl.x, cl.y, 420 * cl.s, 200 * cl.s);
    }
    ctx.globalAlpha = 1;

    if (front && drops.length) {
      const wind = kind === 'thunder' ? 0.35 : 0.15;
      ctx.strokeStyle = isDay ? 'rgba(220,232,245,0.55)' : 'rgba(170,190,215,0.45)';
      ctx.lineWidth = 1.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const d of drops) {
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.len * wind, d.y + d.len);
      }
      ctx.stroke();
    }

    if (front && flakes.length) {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      for (const f of flakes) {
        ctx.moveTo(f.x + f.r, f.y);
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      }
      ctx.fill();
    }

    if (front && fogA > 0.01) {
      ctx.globalAlpha = fogA;
      const fw = w * 1.4;
      for (const b of fogBands) {
        const y = b.y * h - 130;
        const x = -b.x * fw;
        ctx.drawImage(fogSprite, x, y, fw, 300);
        ctx.drawImage(fogSprite, x + fw, y, fw, 300);
      }
      ctx.globalAlpha = 1;
    }

    if (back && bolt) {
      ctx.strokeStyle = `rgba(255,255,240,${Math.min(1, bolt.life * 6)})`;
      ctx.lineWidth = 2.2;
      ctx.shadowColor = 'rgba(200,210,255,0.9)';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      bolt.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    if (front && flash > 0) {
      ctx.fillStyle = `rgba(235,240,255,${flash * 0.35})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  let raf = 0;
  let last = 0;
  let animate = true;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    t += dt;
    update(dt, false);
    draw();
    raf = requestAnimationFrame(frame);
  }

  function renderStatic() {
    update(0, true);
    draw();
  }

  const onResize = () => {
    resize();
    if (!animate) renderStatic();
  };

  resize();
  const ro = new ResizeObserver(onResize);
  ro.observe(canvas);

  return {
    set(next) {
      const changed = next.kind !== kind || next.isDay !== isDay || !!next.golden !== golden;
      kind = next.kind;
      isDay = next.isDay;
      golden = !!next.golden;
      const toggled = next.animate !== animate;
      if (toggled) {
        animate = next.animate;
        cancelAnimationFrame(raf);
        if (animate) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      }
      if (!animate && (changed || toggled)) renderStatic();
    },
    start() {
      if (animate) {
        update(0, true);
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else renderStatic();
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
    },
  };
}

// sunrise / sunset skies, used for clear-ish weather near the sun times
export const GOLDEN = {
  clear: ['#3d5a99', '#f7a46b'],
  partly: ['#4b5f94', '#ee9f74'],
  cloudy: ['#6a6f86', '#c7a08c'],
};

export const PALETTE = {
  clear: { day: ['#2a78d4', '#8fc8f3'], night: ['#08122b', '#1f3260'] },
  partly: { day: ['#4383c6', '#a7cbe8'], night: ['#0e1830', '#2a3859'] },
  cloudy: { day: ['#6c7c8f', '#b3bdc8'], night: ['#191f29', '#373f4c'] },
  fog: { day: ['#949ea8', '#d0d5da'], night: ['#262b31', '#464c54'] },
  drizzle: { day: ['#5a6a7b', '#97a4b1'], night: ['#141a23', '#2e3743'] },
  rain: { day: ['#46535f', '#808d9a'], night: ['#0e1319', '#262e38'] },
  snow: { day: ['#8a9fb5', '#e0e7ee'], night: ['#1c2533', '#455266'] },
  thunder: { day: ['#2b313c', '#565e6b'], night: ['#08090e', '#20242c'] },
};
