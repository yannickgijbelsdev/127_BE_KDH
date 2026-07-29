import { hasConsent } from './consent';

const KEY = 'fav_tools';
const YEAR = 60 * 60 * 24 * 365;

export const getFavorites = () => {
  if (!hasConsent()) return [];
  const m = document.cookie.match(/(?:^|; )fav_tools=([^;]+)/);
  if (!m) return [];
  try { return JSON.parse(decodeURIComponent(m[1])); } catch { return []; }
};

export const isFavorite = (id) => getFavorites().includes(id);

// Returns { ok, favorites, needConsent }
export const toggleFavorite = (id) => {
  if (!hasConsent()) return { ok: false, needConsent: true, favorites: [] };
  const cur = getFavorites();
  const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
  document.cookie = `${KEY}=${encodeURIComponent(JSON.stringify(next))}; path=/; max-age=${YEAR}; SameSite=Lax`;
  window.dispatchEvent(new Event('favchange'));
  return { ok: true, favorites: next };
};
