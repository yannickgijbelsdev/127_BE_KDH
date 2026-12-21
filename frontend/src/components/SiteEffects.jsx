'use client';
import { useEffect } from 'react';
import AdminNavBar from './admin/AdminNavBar';
import CookieBanner from './CookieBanner';
import { useIsAdmin } from '@/lib/useIsAdmin';
import { usePath } from '@/lib/usePath';
import { purgeExpired } from '@/utils/fileStore';

const DEVTOOLS_KEYS = [73, 74, 67]; // Ctrl+Shift+ I, J, C

/** What runs on every page: cookie banner, admin sidebar, file clean-up and the copy protection for visitors. */
const SiteEffects = () => {
  const isAdmin = useIsAdmin();
  const pathname = usePath();

  useEffect(() => { purgeExpired(); }, []);

  // Visitors cannot right-click, select, copy or open the developer tools with the keyboard.
  useEffect(() => {
    if (isAdmin) return undefined;
    const block = (e) => e.preventDefault();
    const onKeyDown = (e) => {
      const devtools = e.keyCode === 123 // F12
        || (e.ctrlKey && e.shiftKey && DEVTOOLS_KEYS.includes(e.keyCode))
        || (e.ctrlKey && e.keyCode === 85); // Ctrl+U
      if (devtools) e.preventDefault();
    };
    document.addEventListener('contextmenu', block);
    document.addEventListener('selectstart', block);
    document.addEventListener('copy', block);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('contextmenu', block);
      document.removeEventListener('selectstart', block);
      document.removeEventListener('copy', block);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isAdmin]);

  return (
    <>
      {isAdmin && pathname !== '/localhost' && <AdminNavBar />}
      <CookieBanner />
    </>
  );
};

export default SiteEffects;
