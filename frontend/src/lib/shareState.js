// Puts what someone filled in into the part of a link after the #. Browsers never send that part to a server.
const toUrl = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromUrl = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export const linkWith = (key, value) => {
  const data = toUrl(new TextEncoder().encode(JSON.stringify(value)));
  return `${window.location.origin}${window.location.pathname}#${key}=${data}`;
};

/** What linkWith put in the current address, or null when it is missing or damaged. */
export const readLink = (key) => {
  const m = window.location.hash.match(new RegExp(`^#${key}=([\\w-]+)$`));
  if (!m) return null;
  try { return JSON.parse(new TextDecoder().decode(fromUrl(m[1]))); } catch { return null; }
};
