import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePath } from '@/lib/usePath';
import { ChevronDown, Globe } from 'lucide-react';
import AccountButton from '../account/AccountButton';
import { useLang, useT } from '../lib/i18n';
import { basePath, localPath } from '../lib/lang';
import { CATEGORIES, TOOLS, categoryName, getTool, toolHref, toolText } from '../tools/registry';
import { getLesson } from '../learn/registry';
import Logo from './Logo';

// Shown straight in the bar on wide screens; everything is in the Tools menu.
const QUICK = ['qr-code', 'password-generator', 'pdf-merge', 'image-compressor'];

/** The header is split like the 127 logo, and its Tools menu lists every tool by category. */
const SiteHeader = ({ onSuggest }) => {
  const [open, setOpen] = useState(false);
  const pathname = usePath();
  const lang = useLang();
  const t = useT();
  const ref = useRef(null);
  // The page the language switch stays on, or the homepage when this page does not exist.
  const base = basePath(pathname);
  const page = ['/tools', '/learn', '/privacy', '/terms', '/account'].includes(base) || getTool(base.replace('/tools/', '')) || getLesson(base.replace('/learn/', '')) ? base : '/';

  useEffect(() => setOpen(false), [pathname]);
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
    <header className="k-hdr" ref={ref}>
      <div className="k-hdr-in">
        <div className="k-hdr-part k-hdr-left">
          <Link href={localPath(lang, '/')} className="k-logo" aria-label="127, home">
            <Logo width="53" height="28" />
          </Link>
        </div>
        <div className="k-hdr-part k-hdr-right">
          <nav className="k-nav" aria-label="Menu">
            <button type="button" className="k-nav-tools" aria-expanded={open} aria-controls="k-menu" onClick={() => setOpen(!open)}>
              Tools <ChevronDown className="k-ico" aria-hidden="true" />
            </button>
            <Link className="k-nav-learn" href={localPath(lang, '/learn')} prefetch={false} aria-current={base.startsWith('/learn') ? 'page' : undefined} data-testid="nav-learn">Learn</Link>
            {QUICK.map(getTool).map((x) => (
              <Link key={x.id} className="k-quick" href={toolHref(x, lang)} aria-current={pathname === toolHref(x, lang) ? 'page' : undefined}>{toolText(x, lang).name}</Link>
            ))}
          </nav>
          <div className="k-lang" role="group" aria-label="Taal / Language">
            <Globe className="k-ico" aria-hidden="true" />
            {[['nl', 'Nederlands'], ['en', 'English']].map(([l, name]) => (
              <Link key={l} href={localPath(l, page)} prefetch={false} hrefLang={l} lang={l} title={name} aria-label={name} aria-current={l === lang ? 'true' : undefined} data-testid={`lang-${l}`}>{l.toUpperCase()}</Link>
            ))}
          </div>
          <button type="button" className="k-hdr-btn" onClick={onSuggest} data-testid="suggest-tool-button" aria-label={t('Suggest a tool', 'Stel een tool voor')}><span className="k-long">{t('Suggest a tool', 'Stel een tool voor')}</span><span className="k-short">{t('Suggest', 'Voorstel')}</span></button>
          <AccountButton />
        </div>
      </div>

      {open && (
        <div id="k-menu" className="k-menu">
          <p className="k-menu-learn"><Link href={localPath(lang, '/learn')} prefetch={false}>127 Learn</Link> {t('Step-by-step tutorials', 'Tutorials, stap voor stap')}</p>
          <div className="k-menu-grid">
            {CATEGORIES.map((c) => {
              const items = TOOLS.filter((x) => x.category === c);
              if (!items.length) return null;
              return (
                <div key={c}>
                  <p className="k-menu-h">{categoryName(c, lang)}</p>
                  <ul>
                    {items.map((x) => (
                      <li key={x.id}><Link prefetch={false} href={toolHref(x, lang)} aria-current={pathname === toolHref(x, lang) ? 'page' : undefined}>{toolText(x, lang).name}</Link></li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <p className="k-menu-foot"><Link href={localPath(lang, '/tools')}>{t(`See all ${TOOLS.length} tools on one page`, `Bekijk alle ${TOOLS.length} tools op één pagina`)}</Link></p>
        </div>
      )}
    </header>
  );
};

export default SiteHeader;
