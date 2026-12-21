/**
 * Draws names: everyone gives to one other person and gets from one. `blocked(a, b)` is true when a must
 * not draw b. Returns [[giver, receiver], ...], or null when no draw is possible. `shuffle` is passed in,
 * so the draw can use a proper random source.
 */
export const drawNames = (names, blocked, shuffle) => {
  const giverOf = new Map();
  const options = new Map(names.map((a) => [a, shuffle(names.filter((b) => b !== a && !blocked(a, b)))]));
  // Finds a receiver for a; when that one is taken, its giver is moved to another receiver if possible.
  const place = (a, seen) => options.get(a).some((b) => {
    if (seen.has(b)) return false;
    seen.add(b);
    if (!giverOf.has(b) || place(giverOf.get(b), seen)) { giverOf.set(b, a); return true; }
    return false;
  });
  if (!shuffle(names).every((a) => place(a, new Set()))) return null;
  const pairs = new Map([...giverOf].map(([to, from]) => [from, to]));
  return names.map((a) => [a, pairs.get(a)]);
};

/** Names from a text field: one per line or separated by commas, without empty and double ones. */
export const readNames = (text) => {
  const seen = new Set();
  return text.split(/[\n,;]+/).map((s) => s.trim()).filter((s) => {
    const k = s.toLowerCase();
    if (!s || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

export const makeTeams = (names, count) => {
  const teams = Array.from({ length: count }, () => []);
  names.forEach((n, i) => teams[i % count].push(n));
  return teams;
};
