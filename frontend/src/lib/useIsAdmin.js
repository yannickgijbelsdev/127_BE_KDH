'use client';
import { useEffect, useState } from 'react';
import { usePath } from './usePath';

/** Whether this browser holds an admin login. False until the page runs in the browser. */
export const useIsAdmin = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePath();
  useEffect(() => {
    const check = () => setIsAdmin(!!localStorage.getItem('admin_token'));
    check();
    window.addEventListener('storage', check);
    window.addEventListener('auth-change', check);
    return () => {
      window.removeEventListener('storage', check);
      window.removeEventListener('auth-change', check);
    };
  }, [pathname]);
  return isAdmin;
};
