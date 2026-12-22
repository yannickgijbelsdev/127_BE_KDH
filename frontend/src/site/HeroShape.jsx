import React, { useLayoutEffect, useRef, useState } from 'react';

// The slash in the logo leans 55.2 across for every 120 up, is 29 wide and stands 7 from the 7.
const LEAN = 55.2 / 120;
const STRIPE = 29 / 120;
const GAP = 8;
const RADIUS = 28;

/**
 * The hero drawn like the logo: a dark block whose right edge leans like the slash, a gap,
 * then the amber slash. Where the text leaves room the lean runs the full height, like the
 * slash in the logo. Where it does not, the slash cuts off the bottom right corner instead
 * (on phones below the text), so the text never sits on the amber.
 */
const HeroShape = () => {
  const [box, setBox] = useState(null);
  const svgRef = useRef(null);
  useLayoutEffect(() => {
    const el = svgRef.current && svgRef.current.parentElement;
    if (!el) return undefined;
    const measure = () => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      const narrow = W < 760;
      const room = Math.min(W - 112, 800); // width the copy needs at the bottom left
      const full = !narrow && (W - GAP - room) / (LEAN + STRIPE) >= H;
      const h = full ? H : narrow ? Math.min(H, 240) : Math.min(H, (W - room) / LEAN);
      el.style.setProperty('--slant-h', `${narrow ? Math.round(h - 70) : 0}px`);
      setBox({ W, H, h, full });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Until the hero is measured (in the page as it arrives) the block is plain, so the text is readable.
  if (!box || !box.W) {
    return <svg ref={svgRef} className="k-shape" aria-hidden="true"><rect className="dark" width="100%" height="100%" rx={RADIUS} /></svg>;
  }
  const { W, H, h, full } = box;
  const cut = LEAN * h;
  const S = STRIPE * h;
  const top = H - h; // where the lean starts
  const R = full ? W - S - GAP : W; // dark block's right edge where the lean starts
  const r = RADIUS;
  const f = (n) => Math.round(n * 10) / 10;
  // Full height: the dark block's top right corner is the lean's start. Corner: it runs square to the edge first.
  const dark = full
    ? `M${r} 0H${f(R)}L${f(R - cut)} ${H}H${r}A${r} ${r} 0 0 1 0 ${H - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`
    : `M${r} 0H${W - r}A${r} ${r} 0 0 1 ${W} ${r}V${f(top)}L${f(W - cut)} ${H}H${r}A${r} ${r} 0 0 1 0 ${H - r}V${r}A${r} ${r} 0 0 1 ${r} 0Z`;
  const a0 = R + GAP;
  const amber = `M${f(a0)} ${f(top)}H${f(a0 + S)}L${f(a0 + S - cut)} ${H}H${f(a0 - cut)}Z`;
  return (
    <svg ref={svgRef} className="k-shape" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id="k-hero-clip"><rect width={W} height={H} /></clipPath></defs>
      <path className="dark" d={dark} />
      <path className="amber" d={amber} clipPath="url(#k-hero-clip)" />
    </svg>
  );
};

export default HeroShape;
