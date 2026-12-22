import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bookmark, Check, Star, X } from 'lucide-react';
import { useLang, useT } from '../lib/i18n';
import { localPath } from '../lib/lang';
import { toolText } from '../tools/registry';
import { api, countActivity, keepForLater, takeOpenAgain, tellNewBadges, useAccount } from './store';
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
  // At the end of the site, so nothing on the page lies over it
  return createPortal(
    <div className="k-dlg-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()} data-testid={testid}>
      <div className="k-dlg" role="dialog" aria-modal="true" aria-label={title}>
        <button type="button" className="k-dlg-x" onClick={onClose} aria-label={t('Close', 'Sluiten')}><X size={18} /></button>
        <div className="k-dlg-head"><h2>{title}</h2>{text && <p>{text}</p>}</div>
        {children}
      </div>
    </div>, document.querySelector('.k-site') || document.body);
};

/** Shown when someone who is not signed in wants to save a tool or a result. onGo keeps it for later, or returns what is wrong. */
export const NeedAccount = ({ what, onGo, onClose }) => {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  const [error, setError] = useState('');
  const go = (hash) => () => {
    const wrong = onGo();
    if (wrong) setError(wrong); else router.push(`${localPath(lang, '/account')}${hash}`);
  };
  return (
    <Dialog title={t('You need an account for this', 'Hiervoor heb je een account nodig')} onClose={onClose} testid="need-account">
      <div className="k-dlg-body">
        <p>{what === 'tool'
          ? t('You can save tools in a free account. We save this tool as soon as you are signed in.', 'Tools bewaar je in een gratis account. We bewaren deze tool zodra je aangemeld bent.')
          : t('You can save results in a free account. What you filled in is kept until you are signed in.', 'Resultaten bewaar je in een gratis account. Wat je invulde, houden we klaar tot je aangemeld bent.')}</p>
        <button type="button" className="k-pbtn k-pbtn-amber" onClick={go('#new')} data-testid="need-new">{t('Create an account', 'Account maken')}</button>
        <button type="button" className="k-pbtn k-pbtn-line" onClick={go('')} data-testid="need-signin">{t('I already have an account', 'Ik heb al een account')}</button>
        <p className="k-dlg-note">{t('You can keep using all tools without an account.', 'Alle tools gebruiken kan ook gewoon zonder account.')}</p>
        {error && <p className="k-dlg-err" role="alert">{error}</p>}
      </div>
    </Dialog>
  );
};

/** Under the name of an open tool: keep the tool, and keep what it says now. */
const SaveBar = ({ tool, boxRef, fav, onStar }) => {
  const t = useT();
  const lang = useLang();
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
  const tooLarge = (result) => new Blob([JSON.stringify(result)]).size > 390000 && t('This result is too large to save.', 'Dit resultaat is te groot om te bewaren.');
  const wait = () => {
    if (!draft.blocks.length) return ''; // nothing filled in yet, so only the account
    const result = { tool: tool.id, title, ...draft };
    return tooLarge(result) || (keepForLater(result) ? '' : errorText('', t));
  };
  const save = async (e) => {
    e.preventDefault();
    const result = { tool: tool.id, title: title.trim(), ...draft };
    if (tooLarge(result)) { setError(tooLarge(result)); return; }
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
      {canSave(tool) && (
        <button type="button" className="k-back k-share" onClick={start} data-testid="save-result"><Bookmark className="k-ico" aria-hidden="true" /> {t('Save result', 'Resultaat bewaren')}</button>
      )}
      <span aria-live="polite">{saved && <Link className="k-saved" href={localPath(lang, '/account')} data-testid="result-saved"><Check className="k-ico" aria-hidden="true" /> {t('Saved. See your results', 'Bewaard. Bekijk je resultaten')}</Link>}</span>
      {draft && signedOut && <NeedAccount what="result" onGo={wait} onClose={() => setDraft(null)} />}
      {draft && !signedOut && (
        <Dialog title={t('Save result', 'Resultaat bewaren')} text={toolText(tool, lang).name} onClose={() => setDraft(null)} testid="save-dialog">
          {draft.blocks.length === 0 ? <div className="k-dlg-body"><p className="k-dlg-note">{t('There is nothing to save yet. Use the tool first.', 'Er is nog niets om te bewaren. Gebruik eerst de tool.')}</p></div> : (
            <form className="k-dlg-body" onSubmit={save}>
              <label>{t('Name, to find it again', 'Naam, om het terug te vinden')}<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required autoFocus data-testid="result-title" /></label>
              <p className="k-dlg-note">{t('We keep what you filled in and the answer in your account, on our server. Do not save passwords this way.', 'We bewaren wat je invulde en het antwoord in je account, op onze server. Bewaar zo geen wachtwoorden.')}</p>
              {error && <p className="k-dlg-err" role="alert">{error}</p>}
              <button type="submit" className="k-pbtn k-pbtn-amber" disabled={busy || !title.trim() || !account} data-testid="result-save">{t('Save', 'Bewaren')}</button>
            </form>
          )}
        </Dialog>
      )}
    </div>
  );
};

export default SaveBar;
