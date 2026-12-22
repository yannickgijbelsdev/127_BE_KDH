'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { useLang, useT } from '../lib/i18n';
import LessonCard, { GroupIcon } from './LessonCard';
import { GROUPS, LESSONS, groupName, searchLessons } from './registry';
import { logAction, logPageVisit } from '../utils/analytics';

/** /learn: every tutorial, by program, with a search. */
const LearnHome = () => {
  const lang = useLang();
  const t = useT();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('all');
  const box = useRef(null);
  const q = query.trim();
  const found = searchLessons(q, lang);
  const shown = group === 'all' ? found : found.filter((l) => l.group === group);

  useEffect(() => { logPageVisit('learn', '127 Learn'); }, []);
  useEffect(() => {
    if (!q) return undefined;
    const timer = setTimeout(() => logAction('learn', '127 Learn', 'search_query', { query: q, results_count: found.length }), 800);
    return () => clearTimeout(timer);
  }, [q, found.length]);

  return (
    <>
      <section className="k-frame k-toolview" aria-labelledby="learn-title">
        <div className="k-toolview-in k-learnhead">
          <h1 id="learn-title">127 Learn</h1>
          <p className="k-desc">{t(
            'Set up your software yourself, step by step. For Outlook, OneDrive, Teams, Windows, Gmail, iPhone and more.',
            'Stel je software zelf in, stap voor stap. Voor Outlook, OneDrive, Teams, Windows, Gmail, iPhone en meer.',
          )}</p>
          <div className="k-search" role="search">
            <Search className="k-ico" aria-hidden="true" />
            <input
              ref={box}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
              placeholder={t('What do you want to set up?', 'Wat wil je instellen?')}
              aria-label={t('Search tutorials', 'Tutorials zoeken')}
              aria-controls="lesson-list"
              autoComplete="off"
              data-testid="learn-search"
            />
            {query && <button type="button" className="k-clear" onClick={() => { setQuery(''); box.current?.focus(); }}>{t('Clear', 'Wissen')}</button>}
          </div>
        </div>
      </section>

      <section className="k-wrap k-tools" aria-label="Tutorials">
        <div className="k-chips" style={{ marginTop: 0 }} role="group" aria-label={t('Filter by program', 'Filter op programma')}>
          <button type="button" className="k-chip" aria-pressed={group === 'all'} onClick={() => setGroup('all')}>{t('All', 'Alles')} <small>{found.length}</small></button>
          {GROUPS.map((g) => {
            const n = found.filter((l) => l.group === g.id).length;
            if (!n && group !== g.id) return null;
            return (
              <button type="button" key={g.id} className="k-chip" aria-pressed={group === g.id} onClick={() => setGroup(group === g.id ? 'all' : g.id)}>
                <GroupIcon id={g.id} /> {groupName(g.id, lang)} <small>{n}</small>
              </button>
            );
          })}
        </div>
        <div id="lesson-list" aria-live="polite">
          {shown.length === 0 ? (
            <div className="k-empty" data-testid="learn-no-results">
              <strong>{t('No tutorials found', 'Geen tutorials gevonden')}</strong>
              {t('Try another word, or ', 'Probeer een ander woord, of ')}
              <a href="mailto:info@koodh.com">{t('tell us what you want to learn', 'laat ons weten wat je wilt leren')}</a>.
            </div>
          ) : q || group !== 'all' ? (
            <ul className="k-grid">{shown.map((l) => <LessonCard key={l.id} lesson={l} />)}</ul>
          ) : GROUPS.map((g) => {
            const items = LESSONS.filter((l) => l.group === g.id);
            return (
              <div className="k-group" key={g.id}>
                <h2 className="k-group-h">{groupName(g.id, lang)} <small>{items.length}</small></h2>
                <ul className="k-grid">{items.map((l) => <LessonCard key={l.id} lesson={l} />)}</ul>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
};

export default LearnHome;
