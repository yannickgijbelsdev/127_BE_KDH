import { hasConsent } from './consent';
import { api, changeAccount, getAccount } from '../account/store';

const KEY = 'fav_tools';
const YEAR = 60 * 60 * 24 * 365;

/** The favourites in the cookie of this browser, from before saving tools needed an account. */
export const getLocalFavorites = () => {
  if (!hasConsent()) return [];
  const m = document.cookie.match(/(?:^|; )fav_tools=([^;]+)/);
  if (!m) return [];
  try { return JSON.parse(decodeURIComponent(m[1])); } catch { return []; }
};

const setLocalFavorites = (ids) => {
  document.cookie = `${KEY}=${encodeURIComponent(JSON.stringify(ids))}; path=/; max-age=${ids.length ? YEAR : 0}; SameSite=Lax`;
  window.dispatchEvent(new Event('favchange'));
};

/** Signed in: those of the account. Otherwise those of this browser. */
export const getFavorites = () => getAccount()?.favorites || getLocalFavorites();

export const isFavorite = (id) => getFavorites().includes(id);

/** In an account a tool can be added and taken away. Without one, only taken away: saving tools needs an account. */
export const toggleFavorite = (id) => {
  const cur = getFavorites();
  const on = !cur.includes(id);
  const next = on ? [...cur, id] : cur.filter((x) => x !== id);
  if (getAccount()) {
    changeAccount({ favorites: next });
    api(on ? 'PUT' : 'DELETE', `/favorites/${id}`).catch(() => changeAccount({ favorites: cur }));
  } else if (!on) {
    setLocalFavorites(next);
  }
};

/** After signing in: what was starred in this browser joins the account. */
export const moveFavoritesToAccount = async () => {
  const mine = getAccount()?.favorites;
  const local = mine ? getLocalFavorites() : [];
  if (!local.length) return;
  const extra = local.filter((id) => !mine.includes(id));
  changeAccount({ favorites: [...mine, ...extra] });
  const done = await Promise.all(extra.map((id) => api('PUT', `/favorites/${id}`).then(() => true, () => false)));
  // Gone from the browser once they are in the account, so a tool that is taken away there stays away
  if (done.every(Boolean)) setLocalFavorites([]);
};
