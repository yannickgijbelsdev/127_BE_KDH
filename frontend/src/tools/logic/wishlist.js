/** Puts a gift at place 1, 2 or 3 of the top 3 (rank 0 to 2), or takes it out when it already stands there. */
export const setRank = (top, id, rank) => {
  const rest = top.filter((x) => x !== id);
  if (top[rank] === id) return rest;
  rest.splice(rank, 0, id);
  return rest.slice(0, 3);
};

/** Every gift can be in the top 3 as long as there are three or fewer. */
export const topMissing = (list) => Math.min(3, list.items.length) - list.top.length;

/** The top 3 first, the rest in the order in which they were added. */
export const inOrder = ({ items, top }) => {
  const place = ({ id }) => (top.includes(id) ? top.indexOf(id) : top.length);
  return [...items].sort((a, b) => place(a) - place(b));
};

/** A web address the way people paste it: 'shop.be/lego' also counts. null when it is no web address. */
export const cleanLink = (text) => {
  const s = text.trim();
  if (!s) return '';
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) && !/^[^/]*\.[^/]*:\d/.test(s) ? s : `https://${s}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? url.href : null;
  } catch { return null; }
};

export const shopOf = (link) => { try { return new URL(link).hostname.replace(/^www\./, ''); } catch { return ''; } };

/** What the part of the address after the # says: a list to look at, or one to change on this device. */
export const readHash = (hash) => {
  const m = hash.match(/^#(list|edit)=([\w-]{8,40})(?:\.([\w-]{16,80}))?$/);
  if (!m || (m[1] === 'edit') !== !!m[3]) return null;
  return { id: m[2], key: m[3] || null };
};
