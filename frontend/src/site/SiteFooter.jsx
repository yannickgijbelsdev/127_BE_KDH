import React from 'react';
import Link from 'next/link';
import { useLang, useT } from '../lib/i18n';
import { localPath } from '../lib/lang';
import { getTool, toolHref, toolText } from '../tools/registry';
import { openCookieSettings } from '../utils/consent';
import Logo from './Logo';

const POPULAR = ['qr-code', 'secret-santa', 'pdf-merge', 'image-compressor', 'domain-check', 'dead-pixel'];

const SiteFooter = ({ onSuggest }) => {
  const lang = useLang();
  const t = useT();
  return (
    <footer className="k-ftr">
      <div className="k-wrap k-ftr-in">
        <div>
          <p className="k-ftr-tag">{t('Every tool you need.', 'Elke tool die je nodig hebt.')} <em>{t('On one page.', 'Op één pagina.')}</em></p>
          <p style={{ marginTop: 14 }}><a href="mailto:info@koodh.com">info@koodh.com</a></p>
        </div>
        <ul>
          {POPULAR.map(getTool).map((x) => <li key={x.id}><Link href={toolHref(x, lang)}>{toolText(x, lang).name}</Link></li>)}
        </ul>
        <ul>
          <li><Link href={localPath(lang, '/tools')}>{t('All tools', 'Alle tools')}</Link></li>
          <li><Link href={localPath(lang, '/learn')} prefetch={false}>127 Learn</Link></li>
          <li><Link href={localPath(lang, '/account')} prefetch={false}>{t('Your account', 'Je account')}</Link></li>
          <li><button type="button" onClick={onSuggest}>{t('Suggest a tool', 'Stel een tool voor')}</button></li>
          <li><a href="https://koodh.com" target="_blank" rel="noopener noreferrer">koodh.com</a></li>
        </ul>
      </div>
      <div className="k-wrap k-ftr-big" aria-hidden="true"><Logo ink="#0b0f19" slash="#f59e0b" /></div>
      <div className="k-wrap k-ftr-legal">
        <span>© {new Date().getFullYear()} Koodh</span>
        <Link href={localPath(lang, '/privacy')} data-testid="footer-privacy-link">{t('Privacy policy', 'Privacybeleid')}</Link>
        <Link href={localPath(lang, '/terms')} data-testid="footer-terms-link">{t('Terms', 'Voorwaarden')}</Link>
        <button type="button" onClick={openCookieSettings} data-testid="footer-cookie-settings">{t('Cookie settings', 'Cookie-instellingen')}</button>
        <a className="k-by" href="https://koodh.com" target="_blank" rel="noopener noreferrer" data-testid="footer-koodh-family">{t('A website of the', 'Een website van de')} <img src="/img/koodh-wordmark.svg" alt="Koodh" width="282" height="76" /> {t('family', 'familie')}</a>
      </div>
    </footer>
  );
};

export default SiteFooter;
