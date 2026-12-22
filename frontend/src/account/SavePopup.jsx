import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, X } from 'lucide-react';
import { useLang, useT } from '../lib/i18n';
import { localPath } from '../lib/lang';
import { toolText } from '../tools/registry';
import { onFinished, saysWhenDone } from './finished';
import { isAnswer, takeSnapshot } from './snapshot';
import { api, keepForLater, tellNewBadges, useAccount } from './store';
import { errorText } from './texts';

// Tools that answer while you type have no clear end. They are done when somebody copies or downloads the answer,
// or leaves everything as it is for a while.
const TAKES = '[data-copy], [data-testid$="-download"]';
const REST = 4000;
const REST_TYPING = 8000; // the cursor is still in a large text
const REST_LIST = 30000; // a list or a score grows bit by bit
const LISTS = ['shopping-list', 'score-keeper'];
const QUIET = 3 * 60 * 1000; // after "Not now"

let noThanks = false; // somebody without an account said "Not now": only real tests ask again

/** Offers to save the result, once there is one. It lies in a corner, so the result stays in view. */
const SavePopup = ({ tool, boxRef }) => {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  const account = useAccount();
  const [draft, setDraft] = useState(null); // { blocks, controls, live }
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const quietUntil = useRef(0);
  const emptied = useRef(false); // the last thing somebody did was clearing a field
  const [here, setHere] = useState(false); // not in the page as the server sends it
  useEffect(() => setHere(true), []);
  const name = toolText(tool, lang).name;

  const offer = useRef(null);
  offer.current = async (live) => {
    if (!boxRef.current) return;
    const snapshot = await takeSnapshot(boxRef.current);
    if (live && (emptied.current || !isAnswer(boxRef.current, snapshot))) { setDraft(null); return; }
    if (!snapshot.blocks.length) return;
    // What someone typed says more than which button was on
    const typed = snapshot.controls.find((c) => /^(input|textarea):/.test(c.key) && c.value?.trim() && !/^#[0-9a-f]{6}$/i.test(c.value))?.value.trim().split('\n')[0].slice(0, 60);
    setTitle(`${name}${typed ? `: ${typed}` : ''}`.slice(0, 120));
    setError(''); setSaved(false);
    setDraft({ ...snapshot, live });
  };

  // A tool that says itself when it is done. A new run takes the old offer away.
  useEffect(() => {
    let timer;
    const stop = onFinished((run) => {
      clearTimeout(timer);
      if (!run) { setDraft(null); return; }
      if (run.often && (noThanks || Date.now() < quietUntil.current)) return;
      timer = setTimeout(() => offer.current(false), 700); // the page first has to show it
    });
    return () => { clearTimeout(timer); stop(); };
  }, []);

  // All other tools
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    let timer;
    const rest = () => {
      if (saysWhenDone() || noThanks || Date.now() < quietUntil.current) return;
      offer.current(true);
    };
    const used = (e) => {
      if (!e.isTrusted || saysWhenDone()) return; // not trusted: a saved result that is put back
      clearTimeout(timer);
      if (e.type === 'input') emptied.current = 'value' in e.target && !e.target.value.trim();
      if (e.type === 'click' && e.target.closest(TAKES)) { timer = setTimeout(() => offer.current(true), 400); return; }
      if (e.type === 'click' && !e.target.closest('button, input, select, canvas, [role=button]')) return;
      timer = setTimeout(rest, LISTS.includes(tool.id) ? REST_LIST : e.target.matches('textarea') ? REST_TYPING : REST);
    };
    const events = ['input', 'change', 'click'];
    events.forEach((n) => box.addEventListener(n, used, true));
    return () => { clearTimeout(timer); events.forEach((n) => box.removeEventListener(n, used, true)); };
  }, [tool.id, boxRef]);

  useEffect(() => {
    if (!saved) return undefined;
    const timer = setTimeout(() => setSaved(false), 8000);
    return () => clearTimeout(timer);
  }, [saved]);

  const close = () => {
    if (!saved) { quietUntil.current = Date.now() + QUIET; if (!account) noThanks = true; }
    setDraft(null); setSaved(false);
  };
  /** What to save, or null with a message when it can't be. A tool without an end may have changed since the offer. */
  const result = async () => {
    const { live, ...then } = draft;
    const snapshot = live && boxRef.current ? await takeSnapshot(boxRef.current) : then;
    if (live && (emptied.current || !isAnswer(boxRef.current, snapshot))) { setError(t('There is no result to save now.', 'Er is nu geen resultaat om te bewaren.')); return null; }
    const all = { tool: tool.id, title: title.trim() || name, ...snapshot };
    if (new Blob([JSON.stringify(all)]).size > 390000) { setError(t('This result is too large to save.', 'Dit resultaat is te groot om te bewaren.')); return null; }
    return all;
  };
  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const all = await result();
      if (all) { const r = await api('POST', '/results', all); setDraft(null); setSaved(true); tellNewBadges(r); }
    } catch (err) { setError(errorText(err.message, t)); }
    setBusy(false);
  };
  const toAccount = (hash) => async () => {
    const all = await result();
    if (!all) return;
    if (keepForLater(all)) router.push(`${localPath(lang, '/account')}${hash}`); else setError(errorText('', t));
  };

  if (!here) return null;
  const open = saved || (draft && account !== undefined);
  return createPortal(
    <div className="k-savepop-at" role="status">
      {open && (
        <div className="k-savepop" role="group" aria-label={t('Save result', 'Resultaat bewaren')} data-testid="save-popup">
          <button type="button" className="k-savepop-x" onClick={close} aria-label={t('Close', 'Sluiten')} data-testid="save-close"><X size={18} /></button>
          {saved ? (
            <p className="k-savepop-done" data-testid="result-saved"><Check size={20} aria-hidden="true" /> <span>{t('Saved.', 'Bewaard.')} <Link href={localPath(lang, '/account')}>{t('See your results', 'Bekijk je resultaten')}</Link></span></p>
          ) : (
            <form onSubmit={save}>
              <h2>{draft.live ? t('Save this result?', 'Dit resultaat bewaren?') : t('Done! Save the result?', 'Klaar! Resultaat bewaren?')}</h2>
              {account ? (
                <>
                  {/* Small where it may lie over an answer; the name can be changed on the account page */}
                  {!draft.live && <label>{t('Name, to find it again', 'Naam, om het terug te vinden')}<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} data-testid="result-title" /></label>}
                  <div><button type="submit" className="k-pbtn k-pbtn-amber" disabled={busy} data-testid="result-save">{t('Save', 'Bewaren')}</button>
                    <button type="button" className="k-pbtn k-pbtn-line" onClick={close} data-testid="save-later">{t('Not now', 'Niet nu')}</button></div>
                </>
              ) : (
                <>
                  <p>{t('You need a free account for this.', 'Daarvoor heb je een gratis account nodig.')}</p>
                  <div><button type="button" className="k-pbtn k-pbtn-amber" onClick={toAccount('#new')} data-testid="need-new">{t('Create an account', 'Account maken')}</button>
                    <button type="button" className="k-pbtn k-pbtn-line" onClick={toAccount('')} data-testid="need-signin">{t('Sign in', 'Aanmelden')}</button></div>
                </>
              )}
              {error && <p className="k-dlg-err" role="alert">{error}</p>}
            </form>
          )}
        </div>
      )}
    </div>, document.body);
};

export default SavePopup;
