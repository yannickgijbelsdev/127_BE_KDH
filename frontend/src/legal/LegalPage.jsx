'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import SiteHeader from '../site/SiteHeader';
import SiteFooter from '../site/SiteFooter';
import ToolSuggestionModal from '../components/ToolSuggestionModal';
import { useLang, useT } from '../lib/i18n';
import { localPath } from '../lib/lang';
import { openCookieSettings } from '../utils/consent';

// Who runs 127. The same details as on koodh.com.
export const COMPANY = 'Koodh';
export const ADDRESS = 'Grootschoterweg 141e, 6023 AR Budel-Schoot';
export const KVK = '42066318';
const CONTACT = 'info@koodh.com';
const UPDATED = '22 december 2026';

export const Mail = () => <a href={`mailto:${CONTACT}`}>{CONTACT}</a>;

export const Section = ({ n, title, children }) => (
  <section className="k-legal-sec" id={`s${n}`}>
    <h2><span>{n}.</span> {title}</h2>
    {children}
  </section>
);

export const LegalPage = ({ title, intro, testid, toc, children }) => {
  const lang = useLang();
  const t = useT();
  const [suggest, setSuggest] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <div className="k-site" lang={lang} data-testid={testid}>
      <SiteHeader onSuggest={() => setSuggest(true)} />
      <main>
        <section className="k-frame k-toolview">
          <div className="k-toolview-in">
            <Link href={localPath(lang, '/')} className="k-back" data-testid="legal-back"><ArrowLeft className="k-ico" aria-hidden="true" /> {t('All tools', 'Alle tools')}</Link>
            <div>
              <span className="k-tag">{t('Legal', 'Juridisch')}</span>
              <h1>{title}</h1>
              <p className="k-desc">{intro}</p>
              <p className="k-desc" style={{ fontSize: 14 }}>{t(`Last updated: ${UPDATED.replace('december', 'December')}`, `Laatst bijgewerkt: ${UPDATED}`)}</p>
            </div>
          </div>
        </section>
        <div className="k-wrap k-legal">
          <nav className="k-legal-toc" aria-label={t('Contents', 'Inhoud')}>
            <p>{t('Contents', 'Inhoud')}</p>
            <ol>{toc.map((x, i) => <li key={x}><a href={`#s${i + 1}`}>{x}</a></li>)}</ol>
          </nav>
          <article className="k-legal-body">{children}</article>
        </div>
      </main>
      <SiteFooter onSuggest={() => setSuggest(true)} />
      <ToolSuggestionModal isOpen={suggest} onClose={() => setSuggest(false)} />
    </div>
  );
};

export const CookieSettings = ({ children }) => <button type="button" className="k-linkbtn" onClick={openCookieSettings}>{children}</button>;
