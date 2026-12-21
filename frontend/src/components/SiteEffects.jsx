'use client';
import { useEffect } from 'react';
import CookieBanner from './CookieBanner';
import { purgeExpired } from '@/utils/fileStore';

/** What runs on every page: the cookie banner and the clean-up of files older than 24 hours. */
const SiteEffects = () => {
  useEffect(() => { purgeExpired(); }, []);
  return <CookieBanner />;
};

export default SiteEffects;
