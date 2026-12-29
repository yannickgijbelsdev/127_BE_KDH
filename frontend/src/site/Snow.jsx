'use client';
import React, { useEffect, useRef, useState } from 'react';
import { inSnowSeason } from './snowSeason';

const SNOW = '#ffffff';
const SHADE = '#a9bbdc'; // underside of the snow, so it stands out on the off-white letters
const STEP = 1; // px per column
const GROW = 70; // seconds until the snow lies at its deepest
const START = 0.3; // how much already lies there when the page opens

const wave = (x, seed) => 0.5 + 0.22 * Math.sin(x / 31 + seed) + 0.18 * Math.sin(x / 13 + seed * 2.3) + 0.1 * Math.sin(x / 5.3 + seed * 4.1);

/** Averages neighbours, but not across a jump, such as from the dot of a j to its tail. */
const smooth = (list, n, jump = Infinity) => list.map((v, i) => {
  if (v === null) return null;
  let sum = 0;
  let count = 0;
  for (let j = Math.max(0, i - n); j <= Math.min(list.length - 1, i + n); j += 1) if (list[j] !== null && Math.abs(list[j] - v) < jump) { sum += list[j]; count += 1; }
  return sum / count;
});

/** A place where snow stays: per column its height (null: nothing there) and how much it holds. */
const surface = (x0, tops, { em, rise, cover, seed }) => {
  const reach = Math.max(1, Math.round((em * 0.14) / STEP));
  // Snow stays on what is flat and slides off what is steep.
  const hold = tops.map((y, i) => {
    if (y === null) return 0;
    let high = y;
    for (let j = Math.max(0, i - reach); j <= Math.min(tops.length - 1, i + reach); j += 1) if (tops[j] !== null) high = Math.min(high, tops[j]);
    return Math.max(0, 1 - (y - high) / (em * 0.16));
  });
  const soft = Math.max(1, Math.round((em * 0.035) / STEP));
  return { x0, tops: smooth(tops, soft, em * 0.16), hold: smooth(hold, soft), rise, cover, seed, jump: em * 0.16 };
};

/** The tops of the letters: each letter is drawn where the browser put it and read back. */
const letterSurfaces = (el, ox, oy) => {
  const cs = getComputedStyle(el);
  const em = parseFloat(cs.fontSize);
  const font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const found = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const c = document.createElement('canvas');
  const g = c.getContext('2d', { willReadFrequently: true });
  const pad = 4;
  while (walker.nextNode()) {
    const node = walker.currentNode;
    for (let i = 0; i < node.length; i += 1) {
      const char = node.data[i];
      if (!char.trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const b = range.getBoundingClientRect();
      if (!b.width) continue;
      c.width = Math.ceil(b.width) + pad * 2;
      c.height = Math.ceil(b.height);
      g.font = font;
      g.fillText(char, pad, g.measureText('x').fontBoundingBoxAscent);
      const { data } = g.getImageData(0, 0, c.width, c.height);
      const tops = [];
      for (let x = 0; x < c.width; x += STEP) {
        let top = null;
        for (let y = 0; y < c.height && top === null; y += 1) if (data[(y * c.width + x) * 4 + 3] > 110) top = y + b.top - oy;
        tops.push(top);
      }
      found.push(surface(b.left - ox - pad, tops, { em, rise: em * 0.1, cover: em * (em < 50 ? 0.15 : 0.2), seed: 1 + Math.round(b.top - oy) }));
    }
  }
  return found;
};

/** The top edge of a box such as the search field, with its round corners. */
const boxSurface = (el, ox, oy) => {
  const b = el.getBoundingClientRect();
  const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, b.height / 2);
  const tops = [];
  for (let x = 0; x <= b.width; x += STEP) {
    const dx = Math.max(0, r - Math.min(x, b.width - x));
    tops.push(b.top - oy + r - Math.sqrt(r * r - dx * dx));
  }
  return surface(b.left - ox, tops, { em: 60, rise: 11, cover: 5, seed: 5 });
};

const TITLES = 'h1, h2';
const FIELDS = '.k-search input';
/** What the snow lies on. A tool stays free of snow, apart from the top of its box. */
const placesIn = (host) => [...host.querySelectorAll(`${TITLES}, ${FIELDS}, .k-toolbox`)].filter((el) => !el.parentElement.closest('.k-toolbox'));

/** Done once everything the snow lies on has come to rest. In a tab opened in the background that takes until someone looks. */
const atRest = (host) => {
  const places = placesIn(host);
  return Promise.all(host.getAnimations({ subtree: true })
    .filter((a) => a.effect.getComputedTiming().endTime !== Infinity && places.some((el) => a.effect.target.contains(el)))
    .map((a) => a.finished.catch(() => {})));
};

/** The snow itself: drifts past and piles up on the title, the search field and the floor. */
const Snowfall = () => {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const host = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    const pile = document.createElement('canvas');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let surfaces = [];
    let shape = null;
    let flakes = [];
    let lain = still ? GROW : 0; // seconds of snow so far
    let drawn = -1;
    let frame = 0;
    let last = 0;
    let visible = false;
    let ready = false;

    const depth = () => START + (1 - START) * (1 - (1 - Math.min(1, lain / GROW)) ** 1.6);

    const flake = (anywhere) => {
      const size = Math.random();
      return { x: Math.random() * W, y: anywhere ? Math.random() * H : -8, r: 1.1 + size * size * 3.6, v: 20 + size * 38, sway: 8 + Math.random() * 18, phase: Math.random() * 7, turn: (Math.random() - 0.5) * 1.2, lands: Math.random() < 0.6 };
    };

    // Where everything stands inside the banner, to notice when it moved since the snow was laid.
    const layout = () => {
      const h = host.getBoundingClientRect();
      return [h, ...placesIn(host).map((el) => el.getBoundingClientRect())]
        .map((b) => [b.left - h.left, b.top - h.top, b.width, b.height].map(Math.round).join()).join(' ');
    };
    let laidOn = '';

    const measure = () => {
      laidOn = layout();
      const h = host.getBoundingClientRect();
      const tool = host.querySelector('.k-toolbox');
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.round(h.width);
      // A tool itself stays free of snow: it falls no further than the top of its box.
      H = Math.round(tool ? tool.getBoundingClientRect().top - h.top + 8 : h.height);
      canvas.style.height = `${H}px`;
      [canvas, pile].forEach((c) => { c.width = W * dpr; c.height = H * dpr; });
      surfaces = [];
      placesIn(host).forEach((el) => {
        if (el.matches(TITLES)) surfaces.push(...letterSurfaces(el, h.left, h.top));
        else surfaces.push(boxSurface(el, h.left, h.top));
      });
      if (!tool) {
        const floor = Math.min(44, parseFloat(getComputedStyle(host).paddingBottom) || 24);
        surfaces.push({ x0: 0, tops: Array(Math.ceil(W / STEP) + 1).fill(H), hold: Array(Math.ceil(W / STEP) + 1).fill(1), rise: floor * 1.08, cover: 2, seed: 3, floor: true });
      }
      // The hero is not a rectangle: snow stays inside the block and the slash.
      const paths = [...host.querySelectorAll('.k-shape path')];
      shape = paths.length ? new Path2D(paths.map((p) => p.getAttribute('d')).join(' ')) : null;
      const count = Math.min(150, Math.round((W * H) / 6500));
      flakes = still ? [] : Array.from({ length: count }, (_, i) => flakes[i] || flake(true));
      drawn = -1;
    };

    const thick = (s, i, d) => {
      const x = s.x0 + i * STEP;
      const w = s.floor ? 0.62 + 0.24 * Math.sin(x / 170 + 1) + 0.14 * Math.sin(x / 61) : 0.65 + 0.35 * wave(x, s.seed);
      return s.hold[i] * d * w;
    };

    const drawPile = () => {
      const d = depth();
      if (Math.abs(d - drawn) < 0.004) return;
      drawn = d;
      const g = pile.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      const layer = (s, extra) => {
        g.beginPath();
        let run = [];
        const close = () => {
          if (run.length > 2) {
            run.forEach(([x, top], i) => (i ? g.lineTo(x, top) : g.moveTo(x, top)));
            run.reverse().forEach(([x, , low]) => g.lineTo(x, low));
            g.closePath();
          }
          run = [];
        };
        s.tops.forEach((y, i) => {
          const t = y === null ? 0 : thick(s, i, d);
          if (t < 0.06) { close(); return; }
          if (i && s.jump && Math.abs(y - s.tops[i - 1]) > s.jump) close();
          const x = s.x0 + i * STEP;
          run.push([x, y - s.rise * t, y + s.cover * t * (0.55 + 0.9 * wave(x * 1.6, s.seed + 9)) + extra]);
        });
        close();
        g.fill();
      };
      g.fillStyle = SHADE;
      surfaces.forEach((s) => { if (!s.floor) layer(s, Math.max(1.2, s.cover * 0.12)); });
      g.fillStyle = SNOW;
      surfaces.forEach((s) => layer(s, 0));
    };

    const landed = (f, before) => surfaces.some((s) => {
      const i = Math.round((f.x - s.x0) / STEP);
      if (i < 0 || i >= s.tops.length || s.tops[i] === null || s.hold[i] < 0.2) return false;
      const y = s.tops[i] - s.rise * thick(s, i, depth());
      return before <= y && f.y > y;
    });

    const paint = (now) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      if (shape) { ctx.scale(dpr, dpr); ctx.clip(shape); ctx.setTransform(1, 0, 0, 1, 0, 0); }
      ctx.drawImage(pile, 0, 0);
      ctx.fillStyle = SNOW;
      ctx.strokeStyle = SNOW;
      ctx.lineCap = 'round';
      flakes.forEach((f) => {
        const x = f.x + Math.sin(now * 0.9 + f.phase) * 3;
        if (f.r < 2.6) {
          ctx.setTransform(dpr, 0, 0, dpr, x * dpr, f.y * dpr);
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.arc(0, 0, f.r, 0, 7);
          ctx.fill();
          return;
        }
        // The larger ones are real flakes, with six arms.
        const a = now * f.turn + f.phase;
        const R = f.r * 1.7;
        ctx.globalAlpha = 0.95;
        ctx.lineWidth = 1.1;
        ctx.setTransform(dpr * Math.cos(a), dpr * Math.sin(a), -dpr * Math.sin(a), dpr * Math.cos(a), x * dpr, f.y * dpr);
        ctx.beginPath();
        for (let k = 0; k < 6; k += 1) {
          const c = Math.cos((k * Math.PI) / 3);
          const s = Math.sin((k * Math.PI) / 3);
          const at = (u, v) => [u * c - v * s, u * s + v * c];
          ctx.moveTo(0, 0); ctx.lineTo(...at(R, 0));
          ctx.moveTo(...at(R * 0.85, R * 0.26)); ctx.lineTo(...at(R * 0.55, 0)); ctx.lineTo(...at(R * 0.85, -R * 0.26));
        }
        ctx.stroke();
      });
      ctx.restore();
    };

    const tick = (ms) => {
      const now = ms / 1000;
      const dt = Math.min(0.05, last ? now - last : 0);
      last = now;
      lain += dt;
      flakes.forEach((f, i) => {
        const before = f.y;
        f.y += f.v * dt;
        f.x += Math.sin(now * 0.5 + f.phase) * f.sway * dt;
        if (f.y > H + 8 || (f.lands && landed(f, before))) flakes[i] = flake(false);
      });
      drawPile();
      paint(now);
      frame = requestAnimationFrame(tick);
    };

    const run = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (ready && visible && !still) frame = requestAnimationFrame(tick);
    };
    const settle = () => {
      if (!ready) return;
      measure();
      drawPile();
      paint(last);
    };

    const sizes = new ResizeObserver(settle);
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
    let gone = false;
    // The title rises into place first and needs its own font before it can be measured.
    Promise.all([document.fonts.ready, atRest(host)]).then(() => {
      if (gone) return;
      ready = true;
      settle();
      sizes.observe(host);
      canvas.style.opacity = 1;
      run();
    });
    // Whatever moves later on, such as when the account line changes, takes its snow along.
    const check = setInterval(() => { if (ready && layout() !== laidOn) settle(); }, 400);
    document.fonts.addEventListener('loadingdone', settle);
    seen.observe(host);
    return () => {
      gone = true;
      clearInterval(check);
      document.fonts.removeEventListener('loadingdone', settle);
      cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
    };
  }, []);
  return <canvas ref={ref} className="k-snow" aria-hidden="true" />;
};

/** Snow over a banner, in the season only. The page as it arrives has none: the date is the visitor's. */
const Snow = () => {
  const [snows, setSnows] = useState(false);
  useEffect(() => setSnows(inSnowSeason()), []);
  return snows ? <Snowfall /> : null;
};

export default Snow;
