// Granular cookie consent with two categories:
//  - toolbox: favorites + local processed-file storage (Developer Toolbox)
//  - general: usage/analytics ("regular") cookies
// Stored as JSON in the `cookie_consent` cookie. Presence = a decision was made.
const KEY = 'cookie_consent';
const YEAR = 60 * 60 * 24 * 365;

const read = () => {
  const m = document.cookie.match(/(?:^|; )cookie_consent=([^;]+)/);
  if (!m) return null;
  const raw = m[1];
  try {
    const obj = JSON.parse(decodeURIComponent(raw));
    return { toolbox: !!obj.toolbox, general: !!obj.general };
  } catch {
    if (raw === 'accepted') return { toolbox: true, general: true };
    if (raw === 'declined') return { toolbox: false, general: false };
    return null;
  }
};

export const getConsent = () => read();
export const isDecided = () => read() !== null;
export const getPreferences = () => read() || { toolbox: false, general: false };
export const hasToolboxConsent = () => { const p = read(); return !!(p && p.toolbox); };
export const hasGeneralConsent = () => { const p = read(); return !!(p && p.general); };
// Back-compat: favorites + file storage depend on the Developer Toolbox category.
export const hasConsent = () => hasToolboxConsent();

export const setPreferences = (prefs) => {
  const val = { toolbox: !!prefs.toolbox, general: !!prefs.general };
  document.cookie = `${KEY}=${encodeURIComponent(JSON.stringify(val))}; path=/; max-age=${YEAR}; SameSite=Lax`;
  if (!val.toolbox) {
    document.cookie = 'fav_tools=; path=/; max-age=0; SameSite=Lax';
    try { indexedDB.deleteDatabase('toolbox_files'); } catch (e) {}
  }
  window.dispatchEvent(new Event('consentchange'));
};

// Back-compat helpers for accept-all / decline-all.
export const setConsent = (v) =>
  setPreferences(v === 'accepted' ? { toolbox: true, general: true } : { toolbox: false, general: false });

// Re-open the preferences panel from anywhere (e.g. footer "Cookie Settings").
export const openCookieSettings = () => window.dispatchEvent(new Event('opencookiesettings'));
