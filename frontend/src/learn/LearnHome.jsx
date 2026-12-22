'use client';
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useLang, useT } from '../lib/i18n';
import HeroShape from '../site/HeroShape';
import { GroupIcon } from './GroupIcon';
import { GROUPS, groupName, lessonHref, lessonText, searchLessons } from './registry';
import { logAction, logPageVisit } from '../utils/analytics';

const Row = ({ lesson }) => {
  const lang = useLang();
  const { name, description } = lessonText(lesson, lang);
  return (
    <li>
      <Link href={lessonHref(lesson, lang)} prefetch={false} data-testid={`lesson-${lesson.id}`}>
        <span><strong>{name}</strong>{description}</span>
        <small>{lesson.minutes} min</small>
      </Link>
    </li>
  );
};

/** The start page of 127 Learn: search, one tutorial to try, and every tutorial by program. children: that tutorial's steps. */
const LearnHome = ({ children }) => {
  const lang = useLang();
  const t = useT();
  const [query, setQuery] = useState('');
  const box = useRef(null);
  const list = useRef(null);
  const q = query.trim();
  const found = searchLessons(q, lang);

  useEffect(() => {
    logPageVisit('learn', '127 Learn');
    // The search of the tools links here with what someone looked for.
    const asked = new URLSearchParams(window.location.search).get('q');
    if (asked) setQuery(asked);
  }, []);
  useEffect(() => {
    if (!q) return undefined;
    const timer = setTimeout(() => logAction('learn', '127 Learn', 'search_query', { query: q, results_count: found.length }), 800);
    return () => clearTimeout(timer);
  }, [q, found.length]);
  const onType = (value) => {
    setQuery(value);
    if (value && list.current && list.current.getBoundingClientRect().top > window.innerHeight * 0.75) list.current.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <section className="k-frame k-hero k-lhero" aria-labelledby="learn-title">
        <HeroShape />
        <div className="k-hero-copy">
          <h1 id="learn-title">{t('Set it up yourself. Step by step.', 'Stel het zelf in. Stap voor stap.')}</h1>
          <div className="k-search" role="search">
            <Search className="k-ico" aria-hidden="true" />
            <input
              ref={box}
              type="search"
              value={query}
              onChange={(e) => onType(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
              placeholder={t('What do you want to set up?', 'Wat wil je instellen?')}
              aria-label={t('Search tutorials', 'Tutorials zoeken')}
              aria-controls="lesson-list"
              autoComplete="off"
              data-testid="learn-search"
            />
            {query && <button type="button" className="k-clear" onClick={() => { setQuery(''); box.current?.focus(); }}>{t('Clear', 'Wissen')}</button>}
          </div>
          <ul className="k-lhero-groups">
            {GROUPS.map((g) => <li key={g.id}><a href={`#${g.id}`} onClick={() => setQuery('')}>{groupName(g.id, lang)}</a></li>)}
          </ul>
        </div>
        <aside className="k-try">{children}</aside>
      </section>

      <div id="lesson-list" ref={list} className="k-wrap k-index" aria-live="polite">
        {found.length === 0 && (
          <div className="k-empty" data-testid="learn-no-results">
            <strong>{t('No tutorials found for', 'Geen tutorials gevonden voor')} "{q}"</strong>
            {t('Try another word. At the bottom of this page you can suggest a tutorial.', 'Probeer een ander woord. Onderaan deze pagina kun je een tutorial voorstellen.')}
          </div>
        )}
        {GROUPS.map((g) => {
          const items = found.filter((l) => l.group === g.id);
          if (!items.length) return null;
          return (
            <section key={g.id} id={g.id} className="k-index-group" aria-labelledby={`h-${g.id}`}>
              <h2 id={`h-${g.id}`}><GroupIcon id={g.id} /> {groupName(g.id, lang)}</h2>
              <ul>{items.map((l) => <Row key={l.id} lesson={l} />)}</ul>
            </section>
          );
        })}
      </div>
    </>
  );
};

export default LearnHome;
