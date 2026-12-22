import { hasConsent } from './consent';
import { api, changeAccount, getAccount } from '../account/store';

const KEY = 'fav_tools';
const YEAR = 60 * 60 * 24 * 365;

/** The favourites in the cookie of this browser. */
export const getLocalFavorites = () => {
  if (!hasConsent()) return [];
  const m = document.cookie.match(/(?:^|; )fav_tools=([^;]+)/);
  if (!m) return [];
  try { return JSON.parse(decodeURIComponent(m[1])); } catch { return []; }
};

/** Signed in: those of the account. Otherwise those of this browser. */
export const getFavorites = () => getAccount()?.favorites || getLocalFavorites();

/** Whether a favourite can be kept somewhere: in an account, or in a cookie the visitor allowed. */
export const canKeepFavorites = () => !!getAccount() || hasConsent();

export const isFavorite = (id) => getFavorites().includes(id);

// Returns { ok, favorites, needConsent }
export const toggleFavorite = (id) => {
  if (!canKeepFavorites()) return { ok: false, needConsent: true, favorites: [] };
  const cur = getFavorites();
  const on = !cur.includes(id);
  const next = on ? [...cur, id] : cur.filter((x) => x !== id);
  if (getAccount()) {
    changeAccount({ favorites: next });
    api(on ? 'PUT' : 'DELETE', `/favorites/${id}`).catch(() => changeAccount({ favorites: cur }));
    return { ok: true, favorites: next };
  }
  document.cookie = `${KEY}=${encodeURIComponent(JSON.stringify(next))}; path=/; max-age=${YEAR}; SameSite=Lax`;
  window.dispatchEvent(new Event('favchange'));
  return { ok: true, favorites: next };
};

/** After signing in: what was starred in this browser joins the account. */
export const moveFavoritesToAccount = async () => {
  const mine = getAccount()?.favorites;
  const extra = mine ? getLocalFavorites().filter((id) => !mine.includes(id)) : [];
  if (!extra.length) return;
  changeAccount({ favorites: [...mine, ...extra] });
  await Promise.all(extra.map((id) => api('PUT', `/favorites/${id}`).catch(() => {})));
};
