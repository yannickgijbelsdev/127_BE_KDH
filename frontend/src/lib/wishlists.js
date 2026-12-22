// Talks to backend/wishlists.py, and remembers in this browser which lists and gifts are yours.
const BACKEND = (process.env.REACT_APP_BACKEND_URL || '').replace(/\/$/, '');
const API = `${BACKEND}/api/wishlists`;

const store = (name) => ({
  all: () => { try { return JSON.parse(localStorage.getItem(name)) || {}; } catch { return {}; } },
  set(id, value) {
    const now = this.all();
    if (value === null) delete now[id]; else now[id] = value;
    try { localStorage.setItem(name, JSON.stringify(now)); } catch { /* private window: works until the page closes */ }
  },
});
/** { [list]: { key, title } }: the lists made or opened for changing in this browser. */
export const myLists = store('k_wishlists');
/** { [gift]: token }: what someone said they would give, so only they can take it back. */
export const myGifts = store('k_wishlist_gifts');

/** Asks the server. Throws an error whose message is a short code. `key` proves the list is yours. */
export const wishApi = async (method, path = '', { body, key } = {}) => {
  const raw = body instanceof Blob;
  let r;
  try {
    r = await fetch(API + path, {
      method,
      credentials: 'include',
      headers: { ...(body && !raw && { 'Content-Type': 'application/json' }), ...(key && { 'X-List-Key': key }) },
      body: body && !raw ? JSON.stringify(body) : body,
    });
  } catch { throw new Error('offline'); }
  const data = await r.json().catch(() => null);
  if (r.ok) return data;
  throw new Error(r.status === 429 ? 'busy' : typeof data?.detail === 'string' ? data.detail : r.status === 422 ? 'invalid' : 'failed');
};

export const giftPhoto = (list, photo) => `${API}/${list}/photos/${photo}`;

export const wishError = (code, t) => ({
  not_found: t('This does not exist any more. Reload the page.', 'Dit bestaat niet meer. Herlaad de pagina.'),
  not_yours: t('You cannot change this from here.', 'Je kunt dit hier niet wijzigen.'),
  taken: t('Someone else just chose this gift.', 'Iemand anders heeft dit cadeau net gekozen.'),
  full: t('That is the most we can keep. Delete something first.', 'Meer kunnen we niet bewaren. Verwijder eerst iets.'),
  busy: t('That was a lot at once. Try again in an hour.', 'Dat was veel ineens. Probeer het over een uur opnieuw.'),
  invalid: t('Check what you filled in.', 'Kijk na wat je hebt ingevuld.'),
  bad_link: t('This link is not a web address. Copy it from the address bar of the shop.', 'Deze link is geen webadres. Kopieer hem uit de adresbalk van de winkel.'),
  not_a_photo: t('We cannot read this photo. Choose a JPG, PNG or WebP.', 'We kunnen deze foto niet lezen. Kies een JPG, PNG of WebP.'),
  too_large: t('This photo is too large.', 'Deze foto is te groot.'),
  signed_out: t('You are signed out. Sign in again.', 'Je bent afgemeld. Meld je opnieuw aan.'),
  offline: t('No connection. Check your internet and try again.', 'Geen verbinding. Controleer je internet en probeer opnieuw.'),
}[code] || t('That did not work. Please try again in a moment.', 'Dat is niet gelukt. Probeer het zo meteen opnieuw.'));

/** At most 1000 pixels wide or high, so a large photo from a phone is small to send. */
export const shrinkPhoto = async (file) => {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => { c.toBlob(r, 'image/jpeg', 0.85); });
    if (!blob) throw new Error('not_a_photo');
    return blob;
  } catch { throw new Error('not_a_photo'); } finally { URL.revokeObjectURL(url); }
};
