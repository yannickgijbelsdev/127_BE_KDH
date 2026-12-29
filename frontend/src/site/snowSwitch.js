import { useEffect, useState } from 'react';
import { inSnowSeason } from './snowSeason';

const STORE = '127-snow';
const CHANGED = '127-snow-changed';
let off = null; // null: not read from the browser yet

const isOff = () => {
  if (off === null) {
    try { off = localStorage.getItem(STORE) === 'off'; } catch { off = false; }
  }
  return off;
};

/** Turns the snow on every banner on or off. The browser remembers only that it is off. */
export const setSnow = (on) => {
  off = !on;
  try {
    if (on) localStorage.removeItem(STORE);
    else localStorage.setItem(STORE, 'off');
  } catch { /* storage is turned off: works until the page closes */ }
  window.dispatchEvent(new Event(CHANGED));
};

/** null outside the season (and in the page as it arrives), otherwise whether it snows. */
export const useSnow = () => {
  const [snows, setSnows] = useState(null);
  useEffect(() => {
    if (!inSnowSeason()) return undefined;
    const read = () => setSnows(!isOff());
    const elsewhere = (e) => { if (e.key === STORE) { off = null; read(); } };
    read();
    window.addEventListener(CHANGED, read);
    window.addEventListener('storage', elsewhere);
    return () => {
      window.removeEventListener(CHANGED, read);
      window.removeEventListener('storage', elsewhere);
    };
  }, []);
  return snows;
};
