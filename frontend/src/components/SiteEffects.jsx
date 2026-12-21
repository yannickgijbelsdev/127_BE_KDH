'use client';
import { useEffect } from 'react';
import CookieBanner from './CookieBanner';
import { LangProvider } from '@/lib/i18n';
import { langOf } from '@/lib/lang';
import { usePath } from '@/lib/usePath';
import { purgeExpired } from '@/utils/fileStore';

/** What runs on every page: the cookie banner, the language of the page and the clean-up of files older than 24 hours. */
const SiteEffects = () => {
  const lang = langOf(usePath());
  useEffect(() => { purgeExpired(); }, []);
  // All pages share one <html> tag, so its language is set once a page is open.
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  return <LangProvider lang={lang}><CookieBanner /></LangProvider>;
};

export default SiteEffects;
