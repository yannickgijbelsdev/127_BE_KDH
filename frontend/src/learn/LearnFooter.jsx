'use client';
import React from 'react';
import Link from 'next/link';
import { useLang, useT } from '../lib/i18n';
import { localPath } from '../lib/lang';
import { openCookieSettings } from '../utils/consent';
import Logo from '../site/Logo';
import { GROUPS, groupName, learnHref } from './registry';

const LearnFooter = ({ onSuggest }) => {
  const lang = useLang();
  const t = useT();
  return (
    <footer className="k-ftr k-lftr">
      <div className="k-wrap k-ftr-in">
        <div>
          <p className="k-ftr-tag">{t('Set it up yourself.', 'Stel het zelf in.')} <em>{t('Step by step.', 'Stap voor stap.')}</em></p>
          <p style={{ marginTop: 14 }}><a href="mailto:info@koodh.com">info@koodh.com</a></p>
        </div>
        <ul>
          {GROUPS.map((g) => <li key={g.id}><Link href={`${learnHref(lang)}/#${g.id}`} prefetch={false}>{groupName(g.id, lang)}</Link></li>)}
        </ul>
        <ul>
          <li><button type="button" onClick={onSuggest} data-testid="suggest-lesson">{t('Suggest a tutorial', 'Stel een tutorial voor')}</button></li>
          <li><Link href={localPath(lang, '/')} prefetch={false}>{t('To the tools of 127', 'Naar de tools van 127')}</Link></li>
          <li><Link href={localPath(lang, '/account')} prefetch={false}>{t('Your account', 'Je account')}</Link></li>
          <li><a href="https://koodh.com" target="_blank" rel="noopener noreferrer">koodh.com</a></li>
        </ul>
      </div>
      <div className="k-wrap k-ftr-big" aria-hidden="true"><Logo learn ink="#f7f9fd" slash="#ffb224" /></div>
      <div className="k-wrap k-ftr-legal">
        <span>© {new Date().getFullYear()} Koodh</span>
        <Link href={localPath(lang, '/privacy')} prefetch={false}>{t('Privacy policy', 'Privacybeleid')}</Link>
        <Link href={localPath(lang, '/terms')} prefetch={false}>{t('Terms', 'Voorwaarden')}</Link>
        <button type="button" onClick={openCookieSettings}>{t('Cookie settings', 'Cookie-instellingen')}</button>
        <a className="k-by" href="https://koodh.com" target="_blank" rel="noopener noreferrer">{t('A website of the', 'Een website van de')} <img src="/img/koodh-wordmark.svg" alt="Koodh" width="282" height="76" /> {t('family', 'familie')}</a>
      </div>
    </footer>
  );
};

export default LearnFooter;
