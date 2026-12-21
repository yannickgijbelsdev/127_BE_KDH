'use client';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import {
  ArrowLeft, ArrowRight, Braces, Code, FileText, Film, Globe, LayoutGrid, Lock,
  Monitor, Network, Palette, Search, Star, Terminal, Type,
} from 'lucide-react';
import { CATEGORIES, TOOLS, getTool } from '../tools/registry';
import { TOOL_COMPONENTS } from '../tools/toolComponents';
import { usePath } from '../lib/usePath';
import { getFavorites, toggleFavorite } from '../utils/favorites';
import { hasConsent } from '../utils/consent';
import { logAction, logPageVisit } from '../utils/analytics';
import ToolSuggestionModal from '../components/ToolSuggestionModal';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

const ICONS = {
  Testers: Monitor,
  Files: FileText,
  Media: Film,
  JSON: Braces,
  'Security & Encoding': Lock,
  Text: Type,
  Formatter: Code,
  Developer: Terminal,
  Web: Globe,
  Design: Palette,
  Network,
};
const iconFor = (cat) => ICONS[cat] || LayoutGrid;
const POPULAR = ['password-generator', 'json-yaml', 'pdf-merge', 'image-compressor', 'dns-lookup'];

// Lower-case, without accents, so "jsón" still finds JSON.
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Every word of the query must appear in the name, description, category or id. Name hits rank first. */
const searchTools = (query) => {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return TOOLS;
  return TOOLS
    .map((t) => {
      const name = norm(t.name);
      const hay = `${name} ${norm(t.description)} ${norm(t.category)} ${t.id.replace(/-/g, ' ')}`;
      if (!words.every((w) => hay.includes(w))) return null;
      const score = words.reduce((s, w) => s + (name.startsWith(w) ? 3 : name.includes(w) ? 2 : 0), 0);
      return { t, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.t);
};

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

const ToolCard = ({ t, fav, onStar, current, consent }) => {
  const Icon = iconFor(t.category);
  return (
    <li>
      <Link href={`/tools/${t.id}`} prefetch={false} className="k-card" data-testid={`tool-card-${t.id}`} aria-current={current ? 'page' : undefined}>
        <span className="k-card-ic" aria-hidden="true"><Icon className="k-ico" /></span>
        <h3>{t.name}</h3>
        <p>{t.description}</p>
        <span className="k-cat">{t.category} <ArrowRight className="k-ico" aria-hidden="true" /></span>
      </Link>
      <button
        type="button"
        className={fav ? 'k-star on' : 'k-star'}
        data-testid={`fav-toggle-${t.id}`}
        aria-pressed={fav}
        aria-label={fav ? `Remove ${t.name} from favorites` : `Add ${t.name} to favorites`}
        title={consent ? (fav ? 'Remove from favorites' : 'Add to favorites') : 'Accept toolbox cookies to save favorites'}
        onClick={() => onStar(t.id)}
      >
        <Star className="k-ico" style={{ fill: fav ? 'currentColor' : 'none' }} />
      </button>
    </li>
  );
};

const ToolsHome = () => {
  const { toolId } = useParams();
  const tool = toolId ? getTool(toolId) : null;
  const Tool = tool ? TOOL_COMPONENTS[tool.id] : null;
  const pathname = usePath();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [favs, setFavs] = useState([]);
  const [consent, setConsent] = useState(false);
  const [suggest, setSuggest] = useState(false);
  const [missing, setMissing] = useState(null);
  const searchRef = useRef(null);
  const toolsRef = useRef(null);

  // The page is built before anyone opens it, so what is in the address is read afterwards.
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get('q');
    if (asked) setQuery(asked);
  }, []);
  // nginx answers an unknown address with the homepage, so the page itself tells visitors and search engines.
  useEffect(() => {
    const known = toolId || pathname === '/' || pathname === '/tools';
    setMissing(known ? null : pathname.startsWith('/tools/') ? 'tool' : 'page');
  }, [toolId, pathname]);

  const refreshFavs = useCallback(() => { setFavs(getFavorites()); setConsent(hasConsent()); }, []);
  useEffect(() => {
    refreshFavs();
    window.addEventListener('favchange', refreshFavs);
    window.addEventListener('consentchange', refreshFavs);
    return () => {
      window.removeEventListener('favchange', refreshFavs);
      window.removeEventListener('consentchange', refreshFavs);
    };
  }, [refreshFavs]);
  const onStar = (id) => { toggleFavorite(id); refreshFavs(); };

  // A newly opened tool starts at the top of the page; /tools jumps to the list.
  useEffect(() => {
    if (toolId) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      logPageVisit(toolId, tool ? tool.name : 'Unknown tool');
    } else {
      logPageVisit('home', 'Home');
      if (pathname === '/tools' && toolsRef.current) {
        toolsRef.current.scrollIntoView({ behavior: 'auto' });
      }
    }
  }, [toolId, tool, pathname]);

  // "/" or Ctrl/Cmd+K focuses the search from anywhere on the page.
  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '') || document.activeElement?.isContentEditable;
      if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const q = query.trim();
  const found = useMemo(() => searchTools(q), [q]);
  const shown = cat === 'All' ? found : found.filter((t) => t.category === cat);
  const counts = useMemo(() => {
    const c = {};
    found.forEach((t) => { c[t.category] = (c[t.category] || 0) + 1; });
    return c;
  }, [found]);

  // Log searches once the visitor stops typing.
  useEffect(() => {
    if (!q) return undefined;
    const timer = setTimeout(() => logAction('home', 'Home', 'search_query', { query: q, results_count: found.length }), 800);
    return () => clearTimeout(timer);
  }, [q, found.length]);

  const onType = (value) => {
    setQuery(value);
    // On the homepage the results sit right under the hero; bring them up while typing on small screens.
    if (!toolId && value && toolsRef.current && toolsRef.current.getBoundingClientRect().top > window.innerHeight * 0.85) {
      toolsRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };
  const onSearchKey = (e) => {
    if (e.key === 'Enter' && q && shown.length) {
      e.preventDefault();
      router.push(`/tools/${shown[0].id}`);
      setQuery('');
    } else if (e.key === 'Escape') {
      setQuery('');
    }
  };

  const favTools = TOOLS.filter((t) => favs.includes(t.id));
  const grouped = !q && cat === 'All';

  const searchBox = (
    <div className="k-search" role="search">
      <Search className="k-ico" aria-hidden="true" />
      <input
        ref={searchRef}
        type="search"
        value={query}
        onChange={(e) => onType(e.target.value)}
        onKeyDown={onSearchKey}
        placeholder={`Search ${TOOLS.length} tools…`}
        aria-label="Search tools"
        aria-controls="tool-list"
        autoComplete="off"
        spellCheck={false}
        data-testid="toolbox-search"
      />
      {query
        ? <button type="button" className="k-clear" onClick={() => { setQuery(''); searchRef.current?.focus(); }}>Clear</button>
        : <kbd aria-hidden="true">/</kbd>}
    </div>
  );

  return (
    <div className="k-site">
      {missing && <meta name="robots" content="noindex" />}
      <SiteHeader onSuggest={() => setSuggest(true)} />

      <main>
        {tool ? (
          <section className="k-frame k-toolview" aria-labelledby="tool-title">
            <div className="k-toolview-in">
              <Link href="/" className="k-back" data-testid="back-to-toolbox"><ArrowLeft className="k-ico" aria-hidden="true" /> All tools</Link>
              <div>
                <span className="k-tag">{tool.category}</span>
                <h1 id="tool-title" data-testid="tool-title">{tool.name}</h1>
                <p className="k-desc">{tool.description}</p>
              </div>
              <div className="k-toolbox">
                <Tool key={tool.id} />
              </div>
            </div>
          </section>
        ) : missing ? (
          <section className="k-frame k-toolview">
            <div className="k-toolview-in k-notfound">
              <h1>This {missing} does not exist</h1>
              <p className="k-desc">It may have moved. Search below, or go back to all tools.</p>
              <p style={{ marginTop: 24 }}><Link href="/" className="k-btn k-btn-light">All tools</Link></p>
            </div>
          </section>
        ) : (
          <section className="k-frame k-hero" aria-labelledby="hero-title">
            <HeroShape />
            <div className="k-hero-copy">
              <h1 id="hero-title" className="k-rise d1">Every tool you need. <em>On one page.</em></h1>
              <div className="k-rise d2" style={{ width: '100%' }}>{searchBox}</div>
              <p className="k-facts k-rise d3">
                <span>{TOOLS.length} tools</span>
                <span>{CATEGORIES.length} categories</span>
                <span>Free, without signing up</span>
              </p>
            </div>
            <aside className="k-pop k-rise d3" aria-label="Popular tools">
              <p className="k-pop-h">Popular right now</p>
              <ul>
                {POPULAR.map(getTool).filter(Boolean).map((t) => {
                  const Icon = iconFor(t.category);
                  return (
                    <li key={t.id}>
                      <Link href={`/tools/${t.id}`}>
                        <span className="k-pop-ic" aria-hidden="true"><Icon className="k-ico" /></span>
                        {t.name}
                        <ArrowRight className="k-ico k-pop-go" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </aside>
          </section>
        )}

        <section id="tools" ref={toolsRef} className="k-wrap k-tools" aria-labelledby="tools-title">
          <div className="k-tools-head">
            <h2 id="tools-title">{q ? `${shown.length} ${shown.length === 1 ? 'result' : 'results'} for "${q}"` : tool ? 'More tools' : 'All tools'}</h2>
            {tool ? <div style={{ width: 'min(100%, 520px)' }}>{searchBox}</div> : <p>Pick a tool, or search for one above. Press / to search from anywhere.</p>}
          </div>

          <div className="k-chips" role="group" aria-label="Filter by category">
            <button type="button" className="k-chip" aria-pressed={cat === 'All'} onClick={() => setCat('All')}>All <small>{found.length}</small></button>
            {CATEGORIES.map((c) => {
              const Icon = iconFor(c);
              const n = counts[c] || 0;
              if (!n && cat !== c) return null;
              return (
                <button type="button" key={c} className="k-chip" aria-pressed={cat === c} onClick={() => setCat(cat === c ? 'All' : c)}>
                  <Icon className="k-ico" aria-hidden="true" /> {c} <small>{n}</small>
                </button>
              );
            })}
          </div>

          <div id="tool-list" aria-live="polite">
            {shown.length === 0 ? (
              <div className="k-empty" data-testid="toolbox-no-results">
                <strong>No tools found for "{q}"</strong>
                Try another word, or tell us which tool you are missing.
                <div><button type="button" className="k-btn" onClick={() => setSuggest(true)}>Suggest a tool</button></div>
              </div>
            ) : grouped ? (
              <>
                {favTools.length > 0 && (
                  <div className="k-group" data-testid="favorites-section">
                    <h3 className="k-group-h"><Star className="k-ico" style={{ fill: '#e6a700', color: '#e6a700' }} aria-hidden="true" /> Favorites</h3>
                    <ul className="k-grid">{favTools.map((t) => <ToolCard key={t.id} t={t} fav onStar={onStar} consent={consent} current={t.id === toolId} />)}</ul>
                  </div>
                )}
                {CATEGORIES.map((c) => {
                  const items = TOOLS.filter((t) => t.category === c);
                  if (!items.length) return null;
                  return (
                    <div className="k-group" key={c}>
                      <h3 className="k-group-h">{c} <small>{items.length}</small></h3>
                      <ul className="k-grid">{items.map((t) => <ToolCard key={t.id} t={t} fav={favs.includes(t.id)} onStar={onStar} consent={consent} current={t.id === toolId} />)}</ul>
                    </div>
                  );
                })}
              </>
            ) : (
              <ul className="k-grid" data-testid="toolbox-search-results">
                {shown.map((t) => <ToolCard key={t.id} t={t} fav={favs.includes(t.id)} onStar={onStar} consent={consent} current={t.id === toolId} />)}
              </ul>
            )}
          </div>
        </section>
      </main>

      <SiteFooter onSuggest={() => setSuggest(true)} />
      <ToolSuggestionModal isOpen={suggest} onClose={() => setSuggest(false)} />
    </div>
  );
};

export default ToolsHome;
