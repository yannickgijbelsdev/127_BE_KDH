import React, { useEffect, useRef, useState } from 'react';

const TILES = [
  { top: '6%',  left: '4%',   w: 285, depth: 26, dur: 9,  delay: 0,   mobile: true },
  { top: '11%', left: '68%',  w: 320, depth: 34, dur: 11, delay: 0.6, mobile: true },
  { top: '3%',  left: '38%',  w: 230, depth: 16, dur: 8,  delay: 1.2, mobile: false },
  { top: '32%', left: '80%',  w: 220, depth: 38, dur: 10, delay: 0.3, mobile: false },
  { top: '35%', left: '0%',   w: 225, depth: 30, dur: 12, delay: 0.9, mobile: false },
  { top: '22%', left: '20%',  w: 240, depth: 18, dur: 9.5,delay: 1.6, mobile: false },
  { top: '61%', left: '3%',   w: 260, depth: 22, dur: 10.5,delay: 0.2, mobile: true },
  { top: '66%', left: '71%',  w: 290, depth: 28, dur: 8.5, delay: 1.1, mobile: true },
  { top: '78%', left: '41%',  w: 270, depth: 20, dur: 11.5,delay: 0.5, mobile: false },
];

const FloatingVideoTiles = () => {
  const containerRef = useRef(null);
  const [sources, setSources] = useState([]);

  // Pinned code-on-screen clip for the top-right tile (TILES index 1)
  const CODE_TILE = { src: '/videos/v6.mp4', poster: '/videos/v6.jpg' };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/videos/manifest.json');
        const list = (await res.json()).filter((v) => v.src !== CODE_TILE.src);
        // shuffle for a fresh mix each visit
        for (let i = list.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [list[i], list[j]] = [list[j], list[i]];
        }
        if (!cancelled) setSources(list.slice(0, TILES.length));
      } catch (e) {
        // fail silently — homepage still works without tiles
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let raf;
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--mx', nx.toFixed(3));
        el.style.setProperty('--my', ny.toFixed(3));
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [sources.length]);

  if (!sources.length) return null;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-[1] overflow-hidden pointer-events-none"
      style={{ '--mx': 0, '--my': 0 }}
      aria-hidden="true"
    >
      <style>{`
        @keyframes fvtFloat {
          0%   { transform: translateY(0px) rotate(0deg); }
          50%  { transform: translateY(-16px) rotate(1.3deg); }
          100% { transform: translateY(0px) rotate(0deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .fvt-inner { animation: none !important; }
        }
      `}</style>

      {TILES.map((t, i) => {
        const item = i === 1 ? CODE_TILE : sources[i % sources.length];
        return (
          <div
            key={i}
            className={t.mobile ? 'absolute' : 'absolute hidden md:block'}
            style={{
              top: t.top,
              left: t.left,
              width: `${t.w}px`,
              maxWidth: '46vw',
              transform: `translate3d(calc(var(--mx, 0) * ${t.depth}px), calc(var(--my, 0) * ${t.depth}px), 0)`,
              transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
              willChange: 'transform',
            }}
          >
            <div
              className="fvt-inner rounded-2xl overflow-hidden"
              style={{
                animation: `fvtFloat ${t.dur}s ease-in-out ${t.delay}s infinite`,
                border: '1px solid rgba(255, 255, 255, 0.12)',
                boxShadow: '0 20px 45px rgba(0, 0, 0, 0.55)',
                opacity: 0.72,
              }}
            >
              <div className="relative aspect-video bg-[#11151f]">
                <video
                  src={item.src}
                  poster={item.poster}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  className="absolute inset-0 w-full h-full object-cover"
                  style={{ filter: 'brightness(1.45) saturate(1.15) contrast(1.02)' }}
                />
                <div
                  className="absolute inset-0"
                  style={{ background: 'radial-gradient(120% 120% at 50% 50%, rgba(11,15,25,0) 65%, rgba(11,15,25,0.22) 100%)' }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default FloatingVideoTiles;
