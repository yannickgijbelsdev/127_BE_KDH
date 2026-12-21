'use client';
import { usePathname } from 'next/navigation';

/** The current path without the trailing slash, so it can be compared with '/tools'. */
export const usePath = () => {
  const path = usePathname() || '/';
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
};
