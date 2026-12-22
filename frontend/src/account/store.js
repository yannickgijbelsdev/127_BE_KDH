import { useEffect, useSyncExternalStore } from 'react';

const BACKEND = process.env.REACT_APP_BACKEND_URL || '';
/** On another domain, such as ascit.koodh.com, people sign in with their account of 127.be (backend/shared_accounts.py). */
export const FROM_127 = !!BACKEND && !/^https?:\/\/(www\.)?(127\.be|localhost)(:\d+)?\/?$/.test(BACKEND);
const API = `${BACKEND.replace(/\/$/, '')}/api/account`;

/** Asks the server. Throws an error whose message is the short code from the server, such as "wrong_code". */
export const api = async (method, path, body) => {
  const raw = body instanceof Blob;
  let r;
  try {
    r = await fetch(API + path, {
      method,
      credentials: 'include',
      headers: body && !raw ? { 'Content-Type': 'application/json' } : undefined,
      body: body && !raw ? JSON.stringify(body) : body,
    });
  } catch { throw new Error('offline'); }
  const data = await r.json().catch(() => null);
  if (r.ok) return data;
  if (r.status === 401) setAccount(null);
  throw new Error(r.status === 429 ? 'busy' : typeof data?.detail === 'string' ? data.detail : r.status === 422 ? 'invalid' : 'failed');
};

export const photoUrl = (account) => (account?.photo ? `${API}/photo?v=${account.photo}` : null);

// undefined: not known yet, null: signed out, otherwise the account.
let account;
let asked = false;
const listeners = new Set();

export const getAccount = () => account || null;
export const setAccount = (next) => {
  account = next;
  listeners.forEach((l) => l());
  window.dispatchEvent(new Event('favchange'));
};
export const changeAccount = (part) => account && setAccount({ ...account, ...part });

// This cookie holds no secret. Without it nobody is signed in, so visitors without an account cause no request.
const maybeSignedIn = () => /(?:^|; )k_signed_in=1/.test(document.cookie);
const load = async () => {
  if (asked) return;
  asked = true;
  if (!maybeSignedIn()) { setAccount(null); return; }
  try { setAccount((await api('GET', '/me')).account); } catch { asked = false; setAccount(null); }
};

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const useAccount = () => {
  const now = useSyncExternalStore(subscribe, () => account, () => undefined);
  useEffect(() => { load(); }, []);
  return now;
};

// What waits in this tab while someone signs in: a result to save, or a tool to open again.
const put = (key) => (value) => { try { sessionStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
const take = (key) => () => {
  try { const v = JSON.parse(sessionStorage.getItem(key)); sessionStorage.removeItem(key); return v; } catch { return null; }
};
export const keepForLater = put('k_pending_result');
export const takePending = take('k_pending_result');
export const keepToolForLater = put('k_pending_tool');
export const takePendingTool = take('k_pending_tool');
/** 'result', 'tool' or '': what is waiting. */
export const pendingKind = () => { try { return ['result', 'tool'].find((k) => sessionStorage.getItem(`k_pending_${k}`)) || ''; } catch { return ''; } };
export const openAgain = put('k_open_again');
export const takeOpenAgain = take('k_open_again');

// Badges. Only for who is signed in, and only which tool it was, never what was done with it.
const badgeListeners = new Set();
export const onNewBadges = (l) => { badgeListeners.add(l); return () => { badgeListeners.delete(l); }; };
/** news: new_badges and level, as the server gives them after something was counted. */
export const tellNewBadges = ({ new_badges: ids = [], level }) => {
  const up = level && account?.level && level.level > account.level.level;
  if (level) changeAccount({ level });
  if (ids.length) badgeListeners.forEach((l) => l(up ? [...ids, `level-${level.level}`] : ids));
};
/** what: "used" or "shared". A badge is never worth an error message, so a failure stays quiet. */
export const countActivity = (tool, what) => {
  if (getAccount()) api('POST', '/activity', { tool, what }).then(tellNewBadges, () => {});
};
