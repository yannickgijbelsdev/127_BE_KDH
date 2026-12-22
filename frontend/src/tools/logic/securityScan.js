const STORE = '127_scan_key';

/** The code that goes on the website. backend/security_scan.py makes the same one from the key. */
export const codeOf = async (key) => {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return `127-${[...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 40)}`;
};

/** The secret key of this browser. It is made the first time it is needed, and stays the same so the code keeps working. */
export const ownKey = () => {
  let kept = null;
  try { kept = localStorage.getItem(STORE); } catch { /* storage is turned off */ }
  if (/^[0-9a-f]{48}$/.test(kept || '')) return kept;
  const key = [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, '0')).join('');
  try { localStorage.setItem(STORE, key); } catch { /* the code works until this page closes */ }
  return key;
};

/** The name of a website in what someone typed: https://www.example.com/contact becomes www.example.com. */
export const hostOf = (text) => text.trim().replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').split(/[/?#:]/)[0].toLowerCase();
