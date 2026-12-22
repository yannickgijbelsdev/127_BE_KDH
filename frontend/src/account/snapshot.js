// Turns what stands in an open tool into something that can be saved, and puts it back.
// It reads the page itself, so new tools can be saved without extra work.

const FIELDS = 'input:not([type=file]):not([type=password]):not([type=button]):not([type=submit]), select, textarea:not([readonly]), button[aria-pressed]';
const PICTURES = 'canvas, svg[role=img], img';
const SPECIAL = `input, select, textarea, button, video, audio, pre, ${PICTURES}`;
const MAX_SIDE = 700;

/** Files stay on the device, a wishlist keeps itself, tests have nothing to keep, and passwords and keys do not belong on our server. */
const NOT_SAVED = ['password-generator', 'password-strength', 'jwt-generator', 'jwt-decoder', 'hash-generator', 'timer', 'read-aloud', 'wishlist',
  'dead-pixel', 'printer-test', 'webcam-audio', 'keyboard-test', 'speaker-test'];
export const canSave = (tool) => !['Files', 'Media'].includes(tool.category) && !NOT_SAVED.includes(tool.id);

const tidy = (s) => (s || '').replace(/\s+/g, ' ').trim();

const labelOf = (el) => {
  if (el.getAttribute('aria-label')) return tidy(el.getAttribute('aria-label'));
  const around = el.closest('label');
  if (around) return tidy(around.querySelector('span')?.textContent || [...around.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(' ') || around.textContent);
  // <Label> stands above its field without being linked to it
  for (let e = el, i = 0; e && i < 3; e = e.parentElement, i += 1) {
    const found = e.parentElement?.querySelector(':scope > label, :scope > div > label');
    if (found && !found.contains(el)) return tidy(found.textContent);
  }
  return '';
};

/** Every field with a name that stays the same when the tool opens again. */
const fieldsOf = (root) => {
  const seen = {};
  return [...root.querySelectorAll(FIELDS)].map((el) => {
    const name = `${el.tagName.toLowerCase()}:${el.dataset.testid || el.closest('[data-testid]')?.dataset.testid || ''}`.slice(0, 180);
    seen[name] = (seen[name] || 0) + 1;
    return { el, key: `${name}/${seen[name]}` };
  });
};
const isToggle = (el) => el.tagName === 'BUTTON' || el.type === 'checkbox' || el.type === 'radio';
const isOn = (el) => (el.tagName === 'BUTTON' ? el.getAttribute('aria-pressed') === 'true' : el.checked);

const toPng = (source, width, height) => {
  if (!width || !height) return null;
  const k = Math.min(1, MAX_SIDE / Math.max(width, height));
  const c = document.createElement('canvas');
  c.width = Math.round(width * k); c.height = Math.round(height * k);
  const g = c.getContext('2d');
  g.drawImage(source, 0, 0, c.width, c.height);
  try { return c.toDataURL('image/png'); } catch { return null; } // a picture from another website
};
const drawSvg = (svg) => new Promise((res) => {
  const box = svg.getBoundingClientRect();
  const copy = svg.cloneNode(true);
  const bg = getComputedStyle(svg).backgroundColor;
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  // Twice the size on screen, so a code stays sharp enough to scan
  const w = Math.min(MAX_SIDE, box.width * 2); const h = (w * box.height) / (box.width || 1);
  copy.setAttribute('width', w); copy.setAttribute('height', h);
  copy.style.background = bg; copy.style.color = getComputedStyle(svg).color;
  const img = new Image();
  img.onload = () => res(toPng(img, w, h));
  img.onerror = () => res(null);
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
});
const picture = (el) => {
  if (el.tagName === 'CANVAS') return toPng(el, el.width, el.height);
  if (el.tagName === 'IMG') return toPng(el, el.naturalWidth, el.naturalHeight);
  return drawSvg(el);
};

const shown = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
const inline = (el) => /^(inline|contents)/.test(getComputedStyle(el).display);
/** An element that is one line of text. */
const isLine = (el) => !el.matches(SPECIAL) && !el.querySelector(SPECIAL) && [...el.children].every((c) => inline(c) || c.matches('[aria-hidden=true]'));
const lineText = (el) => {
  const copy = el.cloneNode(true);
  copy.querySelectorAll('[aria-hidden=true], svg').forEach((x) => x.remove());
  return tidy(copy.textContent);
};

const read = async (root) => {
  const blocks = [];
  const add = (kind, value, label = '') => { if (value && value.trim()) blocks.push({ kind, label: label.slice(0, 300), value }); };
  const visit = async (el) => {
    if (!shown(el) || el.matches('[aria-hidden=true], [data-nosave], [data-testid=recent-files], video, audio')) return;
    if (el.matches('input, select, textarea')) {
      if (['file', 'password', 'button', 'submit'].includes(el.type)) return;
      if (el.readOnly) add('text', el.value);
      else if (el.type === 'checkbox' || el.type === 'radio') { if (el.checked) add('input', '✓', labelOf(el)); }
      else add('input', el.tagName === 'SELECT' ? tidy(el.selectedOptions[0]?.textContent) : el.value, labelOf(el));
      return;
    }
    if (el.matches('button')) { if (el.getAttribute('aria-pressed') === 'true') add('input', tidy(el.textContent) || labelOf(el), tidy(el.closest('[role=group]')?.getAttribute('aria-label'))); return; }
    if (el.matches(PICTURES)) { const src = await picture(el); if (src) blocks.push({ kind: 'image', label: tidy(el.getAttribute('aria-label') || el.getAttribute('alt')).slice(0, 300), value: src }); return; }
    if (el.matches('pre')) { add('text', el.textContent); return; }
    if (el.matches('svg')) return;
    if (el.matches('label') && !el.querySelector(FIELDS)) return;
    if (el.matches('label')) { for (const f of el.querySelectorAll('input, select, textarea, button')) await visit(f); return; }
    if (isLine(el)) { add('text', lineText(el)); return; }
    const parts = [...el.children].filter((c) => shown(c) && !c.matches('svg, [aria-hidden=true]'));
    // A name with its answer, such as "With VAT" above "€ 121,00"
    if (parts.length === 2 && parts.every(isLine) && lineText(parts[0]).length < 60 && lineText(parts[1])) { add('text', lineText(parts[1]), lineText(parts[0])); return; }
    for (const n of el.childNodes) {
      if (n.nodeType === 3) add('text', tidy(n.data));
      else if (n.nodeType === 1) await visit(n);
    }
  };
  for (const c of root.children) await visit(c);
  // A heading that only repeats the name of the field below it
  return blocks.filter((b, i) => b.kind !== 'text' || b.label || !blocks[i + 1]?.label || b.value !== blocks[i + 1].label);
};

/** { blocks, controls } of the tool that is open. */
export const takeSnapshot = async (root) => ({
  blocks: await read(root),
  controls: fieldsOf(root).map(({ el, key }) => (isToggle(el) ? { key, on: isOn(el) } : { key, value: el.value })),
});

/** False while nothing is filled in, or while the tool says that something is wrong. */
export const isAnswer = (root, { blocks, controls }) => {
  const typed = controls.filter((c) => /^(input|textarea):/.test(c.key));
  const texts = typed.filter((c) => 'value' in c);
  return blocks.length > 0 && !root.querySelector('[role=alert], .text-red-300') && (!texts.length || typed.length > texts.length || texts.some((c) => c.value.trim()));
};

const fill = (el, value) => {
  // React only notices a change when the value is set the way the browser does it.
  const proto = { INPUT: HTMLInputElement, SELECT: HTMLSelectElement, TEXTAREA: HTMLTextAreaElement }[el.tagName].prototype;
  Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
  el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
};
const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** Fills in the tool the way it was. Some fields only appear after a choice, so it looks again a few times. */
export const putBack = async (root, controls) => {
  const saved = new Map(controls.map((c) => [c.key, c]));
  // The code of a tool arrives after the page itself
  for (let i = 0; i < 100 && !fieldsOf(root).length; i += 1) await pause(100);
  for (let round = 0; round < 8; round += 1) {
    let changed = false;
    // What has to be on goes first: in a row of choices that switches the others off.
    for (const { el, key } of fieldsOf(root)) {
      const c = saved.get(key);
      if (c && isToggle(el) && c.on && !isOn(el)) { el.click(); changed = true; await pause(20); }
    }
    for (const { el, key } of fieldsOf(root)) {
      const c = saved.get(key);
      if (!c || !el.isConnected) continue;
      if (isToggle(el)) { if (c.on === false && isOn(el) && el.type !== 'radio' && round < 4) { el.click(); changed = true; await pause(20); } }
      else if (typeof c.value === 'string' && el.value !== c.value) { fill(el, c.value); changed = true; await pause(20); }
    }
    if (!changed) return;
    await pause(60);
  }
};
