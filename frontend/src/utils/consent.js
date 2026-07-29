// Cookie consent (strictly-necessary decision stored in a single cookie).
const KEY = 'cookie_consent';

export const getConsent = () => {
  const m = document.cookie.match(/(?:^|; )cookie_consent=([^;]+)/);
  return m ? m[1] : null; // 'accepted' | 'declined' | null
};

export const hasConsent = () => getConsent() === 'accepted';

export const setConsent = (val) => {
  const maxAge = 60 * 60 * 24 * 365; // remember the decision for a year
  document.cookie = `${KEY}=${val}; path=/; max-age=${maxAge}; SameSite=Lax`;
  if (val !== 'accepted') {
    // On decline, drop any previously stored preferences/history.
    document.cookie = 'fav_tools=; path=/; max-age=0; SameSite=Lax';
    try { indexedDB.deleteDatabase('toolbox_files'); } catch (e) {}
  }
  window.dispatchEvent(new Event('consentchange'));
};
