'use client';
import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Menu, Search, X } from 'lucide-react';
import AccountButton from '../account/AccountButton';
import { useLang, useT } from '../lib/i18n';
import { localPath } from '../lib/lang';
import { usePath } from '../lib/usePath';
import LangSwitch from '../site/LangSwitch';
import Logo from '../site/Logo';
import { GROUPS, groupName, learnHref, lessonHref, lessonText, searchLessons } from './registry';

/** The header of 127 Learn, light where the one of the tools is dark. Its menu searches and lists every tutorial. */
const LearnHeader = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const path = usePath();
  const lang = useLang();
  const t = useT();
  const ref = useRef(null);
  const found = searchLessons(query.trim(), lang);

  useEffect(() => { setOpen(false); setQuery(''); }, [path]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  return (
    <header className="k-hdr k-lhdr" ref={ref}>
      <div className="k-hdr-in">
        <div className="k-hdr-part k-hdr-left">
          <Link href={learnHref(lang)} prefetch={false} className="k-logo" aria-label="127 Learn, home">
            <Logo learn ink="#0b0f19" slash="#f59e0b" width="152" height="26" />
          </Link>
        </div>
        <div className="k-hdr-part k-hdr-right">
          <nav className="k-nav" aria-label="Menu">
            <button type="button" className="k-nav-tools" aria-expanded={open} aria-controls="k-lmenu" onClick={() => setOpen(!open)} data-testid="learn-menu">
              {open ? <X className="k-ico" aria-hidden="true" /> : <Menu className="k-ico" aria-hidden="true" />} Tutorials
            </button>
          </nav>
          <LangSwitch />
          <Link href={localPath(lang, '/')} prefetch={false} className="k-hdr-btn k-totools" data-testid="to-tools"><ArrowLeft className="k-ico" aria-hidden="true" /> {t('To the tools', 'Naar de tools')}</Link>
          <AccountButton />
        </div>
      </div>

      {open && (
        <div id="k-lmenu" className="k-menu">
          <div className="k-lmenu-top">
            <div className="k-search" role="search">
              <Search className="k-ico" aria-hidden="true" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('What do you want to set up?', 'Wat wil je instellen?')} aria-label={t('Search tutorials', 'Tutorials zoeken')} autoComplete="off" data-testid="learn-menu-search" />
            </div>
            <Link href={localPath(lang, '/')} prefetch={false} className="k-lmenu-tools"><ArrowLeft className="k-ico" aria-hidden="true" /> {t('To the tools', 'Naar de tools')}</Link>
            <LangSwitch />
          </div>
          <div className="k-menu-grid" aria-live="polite">
            {GROUPS.map((g) => {
              const items = found.filter((l) => l.group === g.id);
              if (!items.length) return null;
              return (
                <div key={g.id}>
                  <p className="k-menu-h">{groupName(g.id, lang)}</p>
                  <ul>{items.map((l) => <li key={l.id}><Link prefetch={false} href={lessonHref(l, lang)} aria-current={path === lessonHref(l, lang) ? 'page' : undefined}>{lessonText(l, lang).name}</Link></li>)}</ul>
                </div>
              );
            })}
            {!found.length && <p>{t('No tutorials found. Try another word.', 'Geen tutorials gevonden. Probeer een ander woord.')}</p>}
          </div>
        </div>
      )}
    </header>
  );
};

export default LearnHeader;
