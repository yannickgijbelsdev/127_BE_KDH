import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bookmark, Check, Star, X } from 'lucide-react';
import { useLang, useT } from '../lib/i18n';
import { localPath } from '../lib/lang';
import { toolText } from '../tools/registry';
import { openCookieSettings } from '../utils/consent';
import { ACCOUNTS, api, countActivity, keepForLater, takeOpenAgain, tellNewBadges, useAccount } from './store';
import { NewBadge } from './Badges';
import { canSave, putBack, takeSnapshot } from './snapshot';
import { errorText } from './texts';

// What sends a link to somebody else: the buttons that copy one, WhatsApp and e-mail.
const SHARES = 'button[data-testid$="-link"], [data-testid="wish-copy"], [data-testid="santa-copy"], a[href^="https://wa.me/"], a[href^="mailto:?"]';

export const Dialog = ({ title, text, onClose, children, testid }) => {
  const t = useT();
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="k-dlg-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()} data-testid={testid}>
      <div className="k-dlg" role="dialog" aria-modal="true" aria-label={title}>
        <button type="button" className="k-dlg-x" onClick={onClose} aria-label={t('Close', 'Sluiten')}><X size={18} /></button>
        <div className="k-dlg-head"><h2>{title}</h2>{text && <p>{text}</p>}</div>
        {children}
      </div>
    </div>
  );
};

/** Shown when someone stars a tool without an account and without the cookie for it. */
export const StarDialog = ({ onClose }) => {
  const t = useT();
  const lang = useLang();
  return (
    <Dialog title={t('Keep your tools', 'Bewaar je tools')} text={t('Where should we remember them?', 'Waar mogen we ze onthouden?')} onClose={onClose} testid="star-dialog">
      <div className="k-dlg-body">
        {ACCOUNTS && <Link className="k-pbtn k-pbtn-amber" href={localPath(lang, '/account')}>{t('In an account, on all my devices', 'In een account, op al mijn toestellen')}</Link>}
        <button type="button" className="k-pbtn k-pbtn-line" onClick={() => { onClose(); openCookieSettings(); }}>{t('Only in this browser, with a cookie', 'Alleen in deze browser, met een cookie')}</button>
      </div>
    </Dialog>
  );
};

/** Under the name of an open tool: keep the tool, and keep what it says now. */
const SaveBar = ({ tool, boxRef, fav, onStar }) => {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  const account = useAccount();
  const [draft, setDraft] = useState(null);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const restored = useRef(false);

  // Someone pressed "Open in the tool" on a saved result.
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const again = takeOpenAgain();
    if (again?.tool === tool.id && boxRef.current) putBack(boxRef.current, again.controls);
  }, [tool.id, boxRef]);

  // For the badges: someone does something in the tool, or copies one of its links to share.
  const signedIn = !!account;
  const signedOut = account === null;
  const lastUse = useRef(-Infinity);
  const early = useRef(new Set()); // what happened before we knew whether someone is signed in
  useEffect(() => {
    const box = boxRef.current;
    if (signedOut || !box) return undefined;
    const count = (what) => (signedIn ? countActivity(tool.id, what) : early.current.add(what));
    if (signedIn) { early.current.forEach(count); early.current.clear(); }
    const used = (e) => {
      if (!e.isTrusted) return; // a saved result that is put back
      if (e.type === 'click' && !e.target.closest('button, a, input, canvas, [role=button]')) return;
      if (e.type === 'click' && e.target.closest(SHARES)) count('shared');
      if (e.timeStamp - lastUse.current < 10 * 60 * 1000) return; // the server counts no more than this either
      lastUse.current = e.timeStamp;
      count('used');
    };
    const events = ['input', 'change', 'click', 'drop'];
    events.forEach((name) => box.addEventListener(name, used, true));
    return () => events.forEach((name) => box.removeEventListener(name, used, true));
  }, [signedIn, signedOut, tool.id, boxRef]);

  const start = async () => {
    setError(''); setSaved(false);
    const snapshot = await takeSnapshot(boxRef.current);
    // What someone typed says more than which button was on
    const typed = snapshot.controls.find((c) => /^(input|textarea):/.test(c.key) && c.value?.trim() && !/^#[0-9a-f]{6}$/i.test(c.value))?.value.trim().split('\n')[0].slice(0, 60);
    setTitle(`${toolText(tool, lang).name}${typed ? `: ${typed}` : ''}`.slice(0, 120));
    setDraft(snapshot);
  };
  const save = async (e) => {
    e.preventDefault();
    const result = { tool: tool.id, title: title.trim(), ...draft };
    if (new Blob([JSON.stringify(result)]).size > 390000) { setError(t('This result is too large to save.', 'Dit resultaat is te groot om te bewaren.')); return; }
    if (!account) {
      if (keepForLater(result)) router.push(localPath(lang, '/account'));
      else setError(errorText('', t));
      return;
    }
    setBusy(true);
    try { const r = await api('POST', '/results', result); setDraft(null); setSaved(true); tellNewBadges(r.new_badges); } catch (err) { setError(errorText(err.message, t)); }
    setBusy(false);
  };

  return (
    <div className="k-savebar">
      {signedIn && <NewBadge />}
      <button type="button" className="k-back k-share" aria-pressed={fav} onClick={onStar} data-testid="save-tool">
        <Star className="k-ico" aria-hidden="true" style={fav ? { fill: '#ffb224', color: '#ffb224' } : undefined} /> {fav ? t('Tool saved', 'Tool bewaard') : t('Save tool', 'Tool bewaren')}
      </button>
      {ACCOUNTS && canSave(tool) && (
        <button type="button" className="k-back k-share" onClick={start} data-testid="save-result"><Bookmark className="k-ico" aria-hidden="true" /> {t('Save result', 'Resultaat bewaren')}</button>
      )}
      <span aria-live="polite">{saved && <Link className="k-saved" href={localPath(lang, '/account')} data-testid="result-saved"><Check className="k-ico" aria-hidden="true" /> {t('Saved. See your results', 'Bewaard. Bekijk je resultaten')}</Link>}</span>
      {draft && (
        <Dialog title={t('Save result', 'Resultaat bewaren')} text={toolText(tool, lang).name} onClose={() => setDraft(null)} testid="save-dialog">
          {draft.blocks.length === 0 ? <div className="k-dlg-body"><p className="k-dlg-note">{t('There is nothing to save yet. Use the tool first.', 'Er is nog niets om te bewaren. Gebruik eerst de tool.')}</p></div> : (
            <form className="k-dlg-body" onSubmit={save}>
              <label>{t('Name, to find it again', 'Naam, om het terug te vinden')}<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required autoFocus data-testid="result-title" /></label>
              <p className="k-dlg-note">{t('We keep what you filled in and the answer in your account, on our server. Do not save passwords this way.', 'We bewaren wat je invulde en het antwoord in je account, op onze server. Bewaar zo geen wachtwoorden.')}</p>
              {error && <p className="k-dlg-err" role="alert">{error}</p>}
              <button type="submit" className="k-pbtn k-pbtn-amber" disabled={busy || !title.trim() || account === undefined} data-testid="result-save">{account ? t('Save', 'Bewaren') : t('Sign in and save', 'Aanmelden en bewaren')}</button>
            </form>
          )}
        </Dialog>
      )}
    </div>
  );
};

export default SaveBar;
