'use client';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import {
  ArrowLeft, ArrowRight, Braces, Code, FileText, Film, Globe, LayoutGrid, Lock,
  CalendarDays, Check, Dices, Monitor, Network, Palette, Search, Server, Share2, Star, Terminal, Type, Wallet,
} from 'lucide-react';
import { useLang, useT } from '../lib/i18n';
import { basePath, localPath } from '../lib/lang';
import { CATEGORIES, POPULAR, TOOLS, categoryName, getTool, toolHref, toolText } from '../tools/registry';
import { TOOL_COMPONENTS } from '../tools/toolComponents';
import { usePath } from '../lib/usePath';
import { getFavorites, isFavorite, toggleFavorite } from '../utils/favorites';
import SaveBar, { NeedAccount } from '../account/SaveResult';
import { countActivity, keepToolForLater, useAccount } from '../account/store';
import { logAction, logPageVisit } from '../utils/analytics';
import ToolSuggestionModal from '../components/ToolSuggestionModal';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';
import SiteAbout from './SiteAbout';
import LearnBand, { LearnFound } from '../learn/LearnBand';

const ICONS = {
  Everyday: CalendarDays,
  Fun: Dices,
  'Money & Business': Wallet,
  Testers: Monitor,
  'Scripts & Containers': Server,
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

// Lower-case, without accents, so "jsón" still finds JSON.
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Every word of the query must appear in the name, description, category or id, in English or Dutch. Name hits rank first. */
const searchTools = (query, lang) => {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return TOOLS;
  return TOOLS
    .map((t) => {
      const name = norm(toolText(t, lang).name);
      const hay = norm([t.name, t.description, t.category, t.id.replace(/-/g, ' '), t.words, t.nl?.name, t.nl?.description, categoryName(t.category, 'nl')].join(' '));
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

const ToolCard = ({ tool, fav, onStar, current }) => {
  const lang = useLang();
  const t = useT();
  const { name, description } = toolText(tool, lang);
  const Icon = iconFor(tool.category);
  return (
    <li>
      <Link href={toolHref(tool, lang)} prefetch={false} className="k-card" data-testid={`tool-card-${tool.id}`} aria-current={current ? 'page' : undefined}>
        <span className="k-card-ic" aria-hidden="true"><Icon className="k-ico" /></span>
        <h3>{name}</h3>
        <p>{description}</p>
        <span className="k-cat">{categoryName(tool.category, lang)} <ArrowRight className="k-ico" aria-hidden="true" /></span>
      </Link>
      <button
        type="button"
        className={fav ? 'k-star on' : 'k-star'}
        data-testid={`fav-toggle-${tool.id}`}
        aria-pressed={fav}
        aria-label={fav ? t(`Remove ${name} from favorites`, `${name} uit favorieten halen`) : t(`Add ${name} to favorites`, `${name} aan favorieten toevoegen`)}
        title={fav ? t('Remove from favorites', 'Uit favorieten halen') : t('Add to favorites', 'Aan favorieten toevoegen')}
        onClick={() => onStar(tool.id)}
      >
        <Star className="k-ico" style={{ fill: fav ? 'currentColor' : 'none' }} />
      </button>
    </li>
  );
};

/** Opens the phone's share menu; elsewhere it copies the address. */
const ShareButton = ({ id, name }) => {
  const t = useT();
  const [copied, setCopied] = useState('');
  const done = (how) => { setCopied(how); setTimeout(() => setCopied(''), 4000); };
  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: `${name} | 127`, url }); countActivity(id, 'shared'); done('shared'); } catch { /* closed without sharing */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); countActivity(id, 'shared'); done('copied'); } catch { window.prompt(t('Copy this link', 'Kopieer deze link'), url); }
  };
  return (
    <button type="button" className="k-back k-share" onClick={share} data-testid="share-tool">
      {copied ? <Check className="k-ico" aria-hidden="true" /> : <Share2 className="k-ico" aria-hidden="true" />}
      <span aria-live="polite">{copied === 'copied' ? t('Link copied, it never expires', 'Link gekopieerd, hij vervalt nooit') : copied ? t('Link shared, it never expires', 'Link gedeeld, hij vervalt nooit') : t('Share this tool', 'Deel deze tool')}</span>
    </button>
  );
};

/** In the hero: an account is possible, and never needed. */
const HeroAccount = () => {
  const lang = useLang();
  const t = useT();
  const account = useAccount();
  return (
    <div className="k-hero-acc k-rise d3" data-testid="hero-account">
      {account
        ? <Link href={localPath(lang, '/account')} prefetch={false} className="k-btn k-btn-slash">{t('To your account', 'Naar je account')}</Link>
        : <Link href={`${localPath(lang, '/account')}#new`} prefetch={false} className="k-btn k-btn-slash">{t('Create an account', 'Maak een account')}</Link>}
      <p>{account
        ? t('Here you find your saved tools, results and badges.', 'Hier vind je je bewaarde tools, resultaten en badges.')
        : t('You do not need one: every tool works without an account. With an account you save tools and results.', 'Dat hoeft niet: alle tools werken ook zonder account. Met een account bewaar je tools en resultaten.')}</p>
    </div>
  );
};

/** children: what the page itself adds under the open tool, such as its guide. */
const ToolsHome = ({ children }) => {
  const lang = useLang();
  const t = useT();
  const { toolId } = useParams();
  const tool = toolId ? getTool(toolId) : null;
  const Tool = tool ? TOOL_COMPONENTS[tool.id] : null;
  const pathname = usePath();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [favs, setFavs] = useState([]);
  const [needAccount, setNeedAccount] = useState(null); // the tool someone wants to save without being signed in
  const account = useAccount();
  const boxRef = useRef(null);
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
    const path = basePath(pathname);
    // The Dutch pages stood under /nl/ on 21 December 2026.
    if (/^\/nl(\/|$)/.test(path)) { window.location.replace((path.slice(3) || '/') + window.location.search + window.location.hash); return; }
    const known = toolId || path === '/' || path === '/tools';
    setMissing(known ? null : path.startsWith('/tools/') ? 'tool' : 'page');
  }, [toolId, pathname]);

  const refreshFavs = useCallback(() => { setFavs(getFavorites()); }, []);
  useEffect(() => {
    refreshFavs();
    window.addEventListener('favchange', refreshFavs);
    window.addEventListener('consentchange', refreshFavs);
    return () => {
      window.removeEventListener('favchange', refreshFavs);
      window.removeEventListener('consentchange', refreshFavs);
    };
  }, [refreshFavs]);
  const onStar = (id) => {
    if (account === undefined) return; // not known yet
    // What was starred in this browser before accounts existed can still be taken away
    if (!account && !isFavorite(id)) { setNeedAccount(id); return; }
    toggleFavorite(id);
    refreshFavs();
  };

  // A newly opened tool starts at the top of the page; /tools jumps to the list.
  useEffect(() => {
    if (toolId) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      logPageVisit(toolId, tool ? tool.name : 'Unknown tool');
    } else {
      logPageVisit('home', 'Home');
      if (pathname.endsWith('/tools') && toolsRef.current) {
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
  const found = useMemo(() => searchTools(q, lang), [q, lang]);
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
      router.push(toolHref(shown[0], lang));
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
        placeholder={t(`Search ${TOOLS.length} tools…`, `Zoek in ${TOOLS.length} tools…`)}
        aria-label={t('Search tools', 'Tools zoeken')}
        aria-controls="tool-list"
        autoComplete="off"
        spellCheck={false}
        data-testid="toolbox-search"
      />
      {query
        ? <button type="button" className="k-clear" onClick={() => { setQuery(''); searchRef.current?.focus(); }}>{t('Clear', 'Wissen')}</button>
        : <kbd aria-hidden="true">/</kbd>}
    </div>
  );

  return (
    <div className="k-site" lang={lang}>
      {missing && <meta name="robots" content="noindex" />}
      <SiteHeader onSuggest={() => setSuggest(true)} />

      <main>
        {tool ? (
          <section className="k-frame k-toolview" aria-labelledby="tool-title">
            <div className="k-toolview-in">
              <div className="k-toolbar">
                <Link href={localPath(lang, '/')} className="k-back" data-testid="back-to-toolbox"><ArrowLeft className="k-ico" aria-hidden="true" /> {t('All tools', 'Alle tools')}</Link>
                <ShareButton key={tool.id} id={tool.id} name={toolText(tool, lang).name} />
              </div>
              <div>
                <span className="k-tag">{categoryName(tool.category, lang)}</span>
                <h1 id="tool-title" data-testid="tool-title">{toolText(tool, lang).name}</h1>
                <p className="k-desc">{toolText(tool, lang).description}</p>
              </div>
              <SaveBar key={tool.id} tool={tool} boxRef={boxRef} fav={favs.includes(tool.id)} onStar={() => onStar(tool.id)} />
              <div className="k-toolbox" ref={boxRef}>
                <Tool key={tool.id} />
              </div>
            </div>
          </section>
        ) : missing ? (
          <section className="k-frame k-toolview">
            <div className="k-toolview-in k-notfound">
              <h1>{missing === 'tool' ? t('This tool does not exist', 'Deze tool bestaat niet') : t('This page does not exist', 'Deze pagina bestaat niet')}</h1>
              <p className="k-desc">{t('It may have moved. Search below, or go back to all tools.', 'Misschien is ze verhuisd. Zoek hieronder of ga terug naar alle tools.')}</p>
              <p style={{ marginTop: 24 }}><Link href={localPath(lang, '/')} className="k-btn k-btn-light">{t('All tools', 'Alle tools')}</Link></p>
            </div>
          </section>
        ) : (
          <section className="k-frame k-hero" aria-labelledby="hero-title">
            <HeroShape />
            <div className="k-hero-copy">
              <h1 id="hero-title" className="k-rise d1">{t('Every tool you need.', 'Elke tool die je nodig hebt.')} <em>{t('On one page.', 'Op één pagina.')}</em></h1>
              <div className="k-rise d2" style={{ width: '100%' }}>{searchBox}</div>
              <p className="k-facts k-rise d3">
                <span>{TOOLS.length} tools</span>
                <span>{t(`${CATEGORIES.length} categories`, `${CATEGORIES.length} categorieën`)}</span>
                <span>{t('Free', 'Gratis')}</span>
              </p>
              <HeroAccount />
            </div>
            <aside className="k-pop k-rise d3" aria-label={t('Popular tools', 'Populaire tools')}>
              <p className="k-pop-h">{t('Popular right now', 'Nu populair')}</p>
              <ul>
                {POPULAR.map(getTool).map((x) => {
                  const Icon = iconFor(x.category);
                  return (
                    <li key={x.id}>
                      <Link href={toolHref(x, lang)}>
                        <span className="k-pop-ic" aria-hidden="true"><Icon className="k-ico" /></span>
                        {toolText(x, lang).name}
                        <ArrowRight className="k-ico k-pop-go" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </aside>
          </section>
        )}

        {children}

        <section id="tools" ref={toolsRef} className="k-wrap k-tools" aria-labelledby="tools-title">
          <div className="k-tools-head">
            <h2 id="tools-title">{q ? `${shown.length} ${shown.length === 1 ? t('result for', 'resultaat voor') : t('results for', 'resultaten voor')} "${q}"` : tool ? t('More tools', 'Meer tools') : t('All tools', 'Alle tools')}</h2>
            {tool ? <div style={{ width: 'min(100%, 520px)' }}>{searchBox}</div> : <p>{t('Pick a tool, or search for one above. Press / to search from anywhere.', 'Kies een tool of zoek er hierboven een. Druk op / om overal te zoeken.')}</p>}
          </div>

          <div className="k-chips" role="group" aria-label={t('Filter by category', 'Filter op categorie')}>
            <button type="button" className="k-chip" aria-pressed={cat === 'All'} onClick={() => setCat('All')}>{t('All', 'Alles')} <small>{found.length}</small></button>
            {CATEGORIES.map((c) => {
              const Icon = iconFor(c);
              const n = counts[c] || 0;
              if (!n && cat !== c) return null;
              return (
                <button type="button" key={c} className="k-chip" aria-pressed={cat === c} onClick={() => setCat(cat === c ? 'All' : c)}>
                  <Icon className="k-ico" aria-hidden="true" /> {categoryName(c, lang)} <small>{n}</small>
                </button>
              );
            })}
          </div>

          {q && <LearnFound query={q} />}
          <div id="tool-list" aria-live="polite">
            {shown.length === 0 ? (
              <div className="k-empty" data-testid="toolbox-no-results">
                <strong>{t('No tools found for', 'Geen tools gevonden voor')} "{q}"</strong>
                {t('Try another word, or tell us which tool you are missing.', 'Probeer een ander woord, of laat ons weten welke tool je mist.')}
                <div><button type="button" className="k-btn" onClick={() => setSuggest(true)}>{t('Suggest a tool', 'Stel een tool voor')}</button></div>
              </div>
            ) : grouped ? (
              <>
                {favTools.length > 0 && (
                  <div className="k-group" data-testid="favorites-section">
                    <h3 className="k-group-h"><Star className="k-ico" style={{ fill: '#e6a700', color: '#e6a700' }} aria-hidden="true" /> {t('Favorites', 'Favorieten')}</h3>
                    <ul className="k-grid">{favTools.map((x) => <ToolCard key={x.id} tool={x} fav onStar={onStar} current={x.id === toolId} />)}</ul>
                  </div>
                )}
                {CATEGORIES.map((c) => {
                  const items = TOOLS.filter((t) => t.category === c);
                  if (!items.length) return null;
                  return (
                    <div className="k-group" key={c}>
                      <h3 className="k-group-h">{categoryName(c, lang)} <small>{items.length}</small></h3>
                      <ul className="k-grid">{items.map((x) => <ToolCard key={x.id} tool={x} fav={favs.includes(x.id)} onStar={onStar} current={x.id === toolId} />)}</ul>
                    </div>
                  );
                })}
              </>
            ) : (
              <ul className="k-grid" data-testid="toolbox-search-results">
                {shown.map((x) => <ToolCard key={x.id} tool={x} fav={favs.includes(x.id)} onStar={onStar} current={x.id === toolId} />)}
              </ul>
            )}
          </div>
        </section>

        {!tool && !missing && <LearnBand />}
        {!tool && !missing && <SiteAbout />}
      </main>

      <SiteFooter onSuggest={() => setSuggest(true)} />
      {needAccount && <NeedAccount what="tool" onGo={() => { keepToolForLater(needAccount); }} onClose={() => setNeedAccount(null)} />}
      <ToolSuggestionModal isOpen={suggest} onClose={() => setSuggest(false)} />
    </div>
  );
};

export default ToolsHome;
