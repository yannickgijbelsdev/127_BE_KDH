'use client';
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Camera, Copy, Download, Loader2, Pencil, Search, Star, Trash2 } from 'lucide-react';
import SiteHeader from '../site/SiteHeader';
import SiteFooter from '../site/SiteFooter';
import ToolSuggestionModal from '../components/ToolSuggestionModal';
import { useLang, useT } from '../lib/i18n';
import { localPath } from '../lib/lang';
import { getTool, toolHref, toolText } from '../tools/registry';
import { makeQr } from '../tools/qr';
import { downloadBlob } from '../tools/fileui';
import { moveFavoritesToAccount, toggleFavorite } from '../utils/favorites';
import { FROM_127, api, changeAccount, hasPending, openAgain, setAccount, takePending, useAccount } from './store';
import { Dialog } from './SaveResult';
import { errorText } from './texts';
import { wishApi } from '../lib/wishlists';
import Badges from './Badges';
import Photo, { squarePhoto } from './Photo';

const locale = (lang) => (lang === 'nl' ? 'nl-BE' : 'en-GB');

/** Runs something that can fail, and remembers whether it is busy and what went wrong. */
const useTask = () => {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (work) => {
    setBusy(true); setError('');
    try { return await work(); } catch (e) { setError(errorText(e.message, t)); return undefined; } finally { setBusy(false); }
  };
  return { busy, error, setError, run };
};

const Field = ({ label, hint, value, onChange, ...rest }) => (
  <label>{label}<input value={value} onChange={(e) => onChange(e.target.value)} required {...rest} />{hint && <small>{hint}</small>}</label>
);
const Email = (p) => <Field label={useT()('E-mail address', 'E-mailadres')} type="email" autoComplete="username" maxLength={200} {...p} />;
const Password = (p) => <Field label={useT()('Password', 'Wachtwoord')} type="password" autoComplete="current-password" maxLength={200} {...p} />;
const NewPassword = (p) => {
  const t = useT();
  return <Password label={t('New password', 'Nieuw wachtwoord')} autoComplete="new-password" minLength={12} maxLength={72} hint={t('At least 12 characters.', 'Minstens 12 tekens.')} {...p} />;
};
const Code = (p) => <Field label={useT()('Code from your app', 'Code uit je app')} inputMode="numeric" autoComplete="one-time-code" maxLength={7} placeholder="123 456" {...p} />;
const Submit = ({ task, children, testid, danger }) => (
  <>
    {task.error && <p className="k-dlg-err" role="alert">{task.error}</p>}
    <button type="submit" className={`k-pbtn ${danger ? 'k-pbtn-red' : 'k-pbtn-amber'}`} disabled={task.busy} data-testid={testid}>{task.busy && <Loader2 size={18} className="animate-spin" />}{children}</button>
  </>
);
const submit = (fn) => (e) => { e.preventDefault(); fn(); };

/** The square to scan with an authenticator app, and the key for who cannot scan. */
const ScanCode = ({ link, secret }) => {
  const t = useT();
  const qr = makeQr(link);
  const n = qr.length + 8;
  return (
    <>
      <ol className="k-acc-steps">
        <li>{t('Open an authenticator app on your phone, such as Google Authenticator, Microsoft Authenticator or the passwords app of your phone.', 'Open een authenticator-app op je gsm, zoals Google Authenticator, Microsoft Authenticator of de wachtwoordenapp van je toestel.')}</li>
        <li>{t('Scan this code with it.', 'Scan er deze code mee.')}</li>
        <li>{t('Type the six digits the app shows.', 'Typ de zes cijfers die de app toont.')}</li>
      </ol>
      <div className="k-acc-qr">
        <svg role="img" aria-label={t('QR code for your authenticator app', 'QR-code voor je authenticator-app')} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges">
          <path fill="#0b0f19" d={qr.map((row, y) => row.map((on, x) => (on ? `M${x + 4} ${y + 4}h1v1h-1z` : '')).join('')).join('')} />
        </svg>
        <div>
          <p className="k-dlg-note"><a href={link}>{t('On this phone? Open it in your app', 'Op deze gsm? Open het in je app')}</a></p>
          <p className="k-dlg-note">{t('Cannot scan? Type this key in the app:', 'Lukt scannen niet? Typ deze sleutel in de app:')}</p>
          <code data-testid="totp-secret">{secret.match(/.{1,4}/g).join(' ')}</code>
        </div>
      </div>
    </>
  );
};

const RecoveryCodes = ({ codes, onDone }) => {
  const t = useT();
  const [kept, setKept] = useState(false);
  const [copied, setCopied] = useState(false);
  const text = codes.join('\n');
  return (
    <div className="k-form">
      <h2>{t('Keep your recovery codes', 'Bewaar je herstelcodes')}</h2>
      <p>{t('Lost your phone or forgot your password? Then you need one of these codes. Each works once. We cannot show them again, and without them we cannot get you back in.', 'Gsm kwijt of wachtwoord vergeten? Dan heb je een van deze codes nodig. Elke code werkt één keer. We kunnen ze niet opnieuw tonen, en zonder code kunnen we je niet meer binnenlaten.')}</p>
      <ul className="k-acc-codes" data-testid="recovery-codes">{codes.map((c) => <li key={c}><code>{c}</code></li>)}</ul>
      <div className="k-acc-row">
        <button type="button" className="k-pbtn k-pbtn-ink" onClick={() => { downloadBlob(new Blob([`127.be\n\n${text}\n`], { type: 'text/plain' }), t('127-recovery-codes.txt', '127-herstelcodes.txt')); setKept(true); }}><Download size={17} /> {t('Download', 'Downloaden')}</button>
        <button type="button" className="k-pbtn k-pbtn-line" onClick={async () => { try { await navigator.clipboard.writeText(text); setCopied(true); } catch { /* they can still be downloaded or selected */ } }}><Copy size={17} /> {copied ? t('Copied', 'Gekopieerd') : t('Copy', 'Kopiëren')}</button>
      </div>
      <label className="k-acc-check"><input type="checkbox" checked={kept} onChange={(e) => setKept(e.target.checked)} data-testid="codes-kept" /> {t('I have saved these codes', 'Ik heb deze codes bewaard')}</label>
      <button type="button" className="k-pbtn k-pbtn-amber" disabled={!kept} onClick={onDone} data-testid="codes-done">{t('Continue', 'Verder')}</button>
    </div>
  );
};

/* ================= Signed out ================= */

const SignIn = ({ go, onIn }) => {
  const t = useT();
  const task = useTask();
  const [f, setF] = useState({ email: '', password: '', code: '' });
  const [step, setStep] = useState(1);
  const [recovery, setRecovery] = useState(false);
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v }));
  const send = () => task.run(async () => {
    try { onIn((await api('POST', '/signin', { ...f, email: f.email.trim() })).account); } catch (e) {
      if (e.message !== 'code_needed') throw e;
      setStep(2);
    }
  });
  return (
    <form className="k-form" onSubmit={submit(send)} data-testid="signin-form">
      <h2>{t('Sign in', 'Aanmelden')}</h2>
      {step === 1 ? (
        <>
          <Email value={f.email} onChange={set('email')} autoFocus />
          <Password value={f.password} onChange={set('password')} />
        </>
      ) : recovery
        ? <Field key="r" label={t('Recovery code', 'Herstelcode')} value={f.code} onChange={set('code')} placeholder="xxxx-xxxx-xxxx-xxxx" autoComplete="off" maxLength={40} autoFocus />
        : <Code key="c" value={f.code} onChange={set('code')} autoFocus />}
      <Submit task={task} testid="signin-submit">{step === 1 ? t('Next', 'Volgende') : t('Sign in', 'Aanmelden')}</Submit>
      {step === 1 ? (
        <>
          <button type="button" className="k-pbtn k-pbtn-line" onClick={() => go('signup')} data-testid="to-signup">{t('Create an account', 'Account maken')}</button>
          <button type="button" className="k-linkbtn" onClick={() => go('reset')}>{t('Forgot your password?', 'Wachtwoord vergeten?')}</button>
        </>
      ) : (
        <button type="button" className="k-linkbtn" onClick={() => { setRecovery(!recovery); set('code')(''); task.setError(''); }}>{recovery ? t('Use the code from my app', 'De code uit mijn app gebruiken') : t('Phone lost? Use a recovery code', 'Gsm kwijt? Gebruik een herstelcode')}</button>
      )}
    </form>
  );
};

const SignUp = ({ go, onIn }) => {
  const t = useT();
  const lang = useLang();
  const task = useTask();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [app, setApp] = useState(null);
  const [code, setCode] = useState('');
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v }));
  const first = () => task.run(async () => setApp(await api('POST', '/signup', { ...f, email: f.email.trim() })));
  const second = () => task.run(async () => {
    const r = await api('POST', '/signup/confirm', { signup: app.signup, code });
    onIn(r.account, r.recovery_codes);
  });
  if (app) {
    return (
      <form className="k-form" onSubmit={submit(second)} data-testid="signup-app">
        <h2>{t('Protect your account', 'Beveilig je account')}</h2>
        <ScanCode link={app.app_link} secret={app.secret} />
        <Code value={code} onChange={setCode} />
        <Submit task={task} testid="signup-confirm">{t('Create my account', 'Maak mijn account')}</Submit>
        <button type="button" className="k-linkbtn" onClick={() => { setApp(null); setCode(''); task.setError(''); }}>{t('Back', 'Terug')}</button>
      </form>
    );
  }
  return (
    <form className="k-form" onSubmit={submit(first)} data-testid="signup-form">
      <h2>{t('Create an account', 'Account maken')}</h2>
      <Field label={t('Your name', 'Je naam')} value={f.name} onChange={set('name')} autoComplete="name" maxLength={60} autoFocus />
      <Email value={f.email} onChange={set('email')} />
      <NewPassword label={t('Password', 'Wachtwoord')} value={f.password} onChange={set('password')} />
      <p className="k-dlg-note">{t('In the next step you link an authenticator app. In our ', 'In de volgende stap koppel je een authenticator-app. In ons ')}<Link href={localPath(lang, '/privacy')}>{t('privacy policy', 'privacybeleid')}</Link>{t(' you read what we keep.', ' lees je wat we bewaren.')}</p>
      <Submit task={task} testid="signup-submit">{t('Next', 'Volgende')}</Submit>
      <button type="button" className="k-linkbtn" onClick={() => go('signin')}>{t('I already have an account', 'Ik heb al een account')}</button>
    </form>
  );
};

const Reset = ({ go, onIn }) => {
  const t = useT();
  const task = useTask();
  const [f, setF] = useState({ email: '', recovery_code: '', code: '', password: '' });
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v }));
  return (
    <form className="k-form" onSubmit={submit(() => task.run(async () => onIn((await api('POST', '/reset', { ...f, email: f.email.trim() })).account)))}>
      <h2>{t('New password', 'Nieuw wachtwoord')}</h2>
      <p>{t('You need one of your recovery codes and the app on your phone.', 'Je hebt een van je herstelcodes nodig en de app op je gsm.')}</p>
      <Email value={f.email} onChange={set('email')} autoFocus />
      <Field label={t('Recovery code', 'Herstelcode')} value={f.recovery_code} onChange={set('recovery_code')} placeholder="xxxx-xxxx-xxxx-xxxx" autoComplete="off" maxLength={40} />
      <Code value={f.code} onChange={set('code')} />
      <NewPassword value={f.password} onChange={set('password')} />
      <Submit task={task}>{t('Save and sign in', 'Bewaren en aanmelden')}</Submit>
      <button type="button" className="k-linkbtn" onClick={() => go('signin')}>{t('Back to sign in', 'Terug naar aanmelden')}</button>
    </form>
  );
};

/* ================= Signed in ================= */

/** A saved result, read only. Everything in it is shown as plain text or as a PNG. */
const ResultView = ({ id, onClose, onChange }) => {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  const task = useTask();
  const [r, setR] = useState(null);
  const [title, setTitle] = useState('');
  const [sure, setSure] = useState(false);
  const { run } = task;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { run(async () => { const got = await api('GET', `/results/${id}`); setR(got); setTitle(got.title); }); }, [id]);
  const tool = r && getTool(r.tool);
  const plain = r ? r.blocks.filter((b) => b.kind !== 'image').map((b) => (b.label ? `${b.label}: ${b.value}` : b.value)).join('\n') : '';
  const [copied, setCopied] = useState(false);
  return (
    <Dialog title={r?.title || t('Saved result', 'Bewaard resultaat')} text={tool ? toolText(tool, lang).name : ''} onClose={onClose} testid="result-dialog">
      <div className="k-dlg-body">
        {task.error && <p className="k-dlg-err" role="alert">{task.error}</p>}
        {!r ? !task.error && <Loader2 className="animate-spin" /> : (
          <>
            <div className="k-res" data-testid="result-blocks">
              {r.blocks.map((b, i) => {
                if (b.kind === 'image') return b.value.startsWith('data:image/png;base64,') && <img key={i} src={b.value} alt={b.label} />;
                return <div key={i} className={`k-res-${b.kind}`}>{b.label && <span>{b.label}</span>}<p>{b.value}</p></div>;
              })}
            </div>
            <div className="k-acc-row">
              {tool && r.controls.length > 0 && <button type="button" className="k-pbtn k-pbtn-amber" data-testid="open-again" onClick={() => { openAgain({ tool: r.tool, controls: r.controls }); router.push(toolHref(tool, lang)); }}>{t('Open in the tool', 'Openen in de tool')}</button>}
              <button type="button" className="k-pbtn k-pbtn-line" onClick={async () => { try { await navigator.clipboard.writeText(plain); setCopied(true); } catch { /* no access to the clipboard */ } }}><Copy size={16} /> {copied ? t('Copied', 'Gekopieerd') : t('Copy text', 'Tekst kopiëren')}</button>
            </div>
            <form className="k-acc-inline" onSubmit={submit(() => run(async () => { const x = await api('PUT', `/results/${id}`, { title: title.trim() }); setR({ ...r, ...x }); onChange(); }))}>
              <label>{t('Name', 'Naam')}<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required /></label>
              <button type="submit" className="k-pbtn k-pbtn-line" disabled={task.busy || !title.trim() || title.trim() === r.title}>{t('Rename', 'Hernoemen')}</button>
            </form>
            <button type="button" className="k-linkbtn k-red" data-testid="delete-result" onClick={() => (sure ? run(async () => { await api('DELETE', `/results/${id}`); onChange(); onClose(); }) : setSure(true))}>{sure ? t('Click again to delete it for good', 'Klik nog eens om het definitief te verwijderen') : t('Delete this result', 'Dit resultaat verwijderen')}</button>
          </>
        )}
      </div>
    </Dialog>
  );
};

const Results = ({ first }) => {
  const t = useT();
  const lang = useLang();
  const { error, run } = useTask();
  const [list, setList] = useState(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(() => run(async () => setList((await api('GET', '/results')).results)), []);
  useEffect(() => { load(); }, [load, first]);
  const nameOf = (r) => { const x = getTool(r.tool); return x ? toolText(x, lang).name : r.tool; };
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = (list || []).filter((r) => { const hay = `${r.title} ${nameOf(r)} ${r.preview}`.toLowerCase(); return words.every((w) => hay.includes(w)); });
  return (
    <section className="k-acc-card" aria-labelledby="k-results">
      <div className="k-acc-head">
        <h2 id="k-results">{t('My results', 'Mijn resultaten')} {list?.length > 0 && <small>{list.length}</small>}</h2>
        {list?.length > 0 && <div className="k-acc-search"><Search className="k-ico" aria-hidden="true" /><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Search your results', 'Zoek in je resultaten')} aria-label={t('Search your results', 'Zoek in je resultaten')} data-testid="results-search" /></div>}
      </div>
      {error && <p className="k-dlg-err" role="alert">{error}</p>}
      {list?.length === 0 && <p className="k-acc-empty">{t('Nothing here yet. Open a tool, use it and choose "Save result" above it.', 'Hier staat nog niets. Open een tool, gebruik hem en kies erboven "Resultaat bewaren".')}</p>}
      {list?.length > 0 && !shown.length && <p className="k-acc-empty">{t('No result matches this.', 'Geen resultaat gevonden.')}</p>}
      <ul className="k-acc-list" data-testid="results-list">
        {shown.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => setOpen(r.id)}>
              <b>{r.title}</b>
              <span>{nameOf(r)} · {new Date(r.created_at).toLocaleDateString(locale(lang), { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              <small>{r.preview}</small>
            </button>
          </li>
        ))}
      </ul>
      {open && <ResultView key={open} id={open} onClose={() => setOpen(null)} onChange={load} />}
    </section>
  );
};

const Tools = ({ account }) => {
  const t = useT();
  const lang = useLang();
  const tools = account.favorites.map(getTool).filter(Boolean);
  return (
    <section className="k-acc-card" aria-labelledby="k-mytools">
      <div className="k-acc-head"><h2 id="k-mytools">{t('My tools', 'Mijn tools')} {tools.length > 0 && <small>{tools.length}</small>}</h2></div>
      {!tools.length && <p className="k-acc-empty">{t('No tools saved yet. Click the star of a tool to keep it here.', 'Nog geen tools bewaard. Klik op de ster bij een tool om hem hier te bewaren.')}</p>}
      <ul className="k-acc-tools" data-testid="my-tools">
        {tools.map((x) => (
          <li key={x.id}>
            <Link href={toolHref(x, lang)} prefetch={false}>{toolText(x, lang).name} <ArrowRight className="k-ico" aria-hidden="true" /></Link>
            <button type="button" onClick={() => toggleFavorite(x.id)} aria-label={t(`Remove ${toolText(x, lang).name}`, `${toolText(x, lang).name} weghalen`)}><Star className="k-ico" style={{ fill: 'currentColor' }} /></button>
          </li>
        ))}
      </ul>
      <p><Link className="k-btn" href={localPath(lang, '/tools')}>{t('All tools', 'Alle tools')}</Link></p>
    </section>
  );
};

/** A plain link: the tool reads the part after the # when the page loads. */
const Wishlists = () => {
  const t = useT();
  const lang = useLang();
  const [lists, setLists] = useState([]);
  useEffect(() => { wishApi('GET').then((r) => setLists(r.lists)).catch(() => {}); }, []);
  if (!lists.length) return null;
  return (
    <section className="k-acc-card" aria-labelledby="k-wishlists">
      <div className="k-acc-head"><h2 id="k-wishlists">{t('My wishlists', 'Mijn verlanglijstjes')} <small>{lists.length}</small></h2></div>
      <ul className="k-acc-tools" data-testid="my-wishlists">
        {lists.map((l) => <li key={l.id}><a href={`${toolHref(getTool('wishlist'), lang)}/#list=${l.id}`}>{l.title} <ArrowRight className="k-ico" aria-hidden="true" /></a></li>)}
      </ul>
    </section>
  );
};

/** Password and code, asked again before something that touches the security of the account. */
const ProofDialog = ({ title, text, action, danger, extra, onSend, onClose }) => {
  const t = useT();
  const task = useTask();
  const [f, setF] = useState({ password: '', code: '' });
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v }));
  return (
    <Dialog title={title} text={text} onClose={onClose} testid="proof-dialog">
      <form className="k-dlg-body" onSubmit={submit(() => task.run(() => onSend(f)))}>
        <Password label={t('Current password', 'Huidig wachtwoord')} value={f.password} onChange={set('password')} autoFocus />
        {extra && <NewPassword value={f.new_password || ''} onChange={set('new_password')} />}
        <Field label={t('Code from your app, or a recovery code', 'Code uit je app, of een herstelcode')} value={f.code} onChange={set('code')} autoComplete="one-time-code" maxLength={40} />
        <Submit task={task} danger={danger} testid="proof-submit">{action}</Submit>
      </form>
    </Dialog>
  );
};

const Security = ({ account, onCodes }) => {
  const t = useT();
  const task = useTask();
  const app = useTask();
  const [open, setOpen] = useState('');
  const [next, setNext] = useState(null);
  const [code, setCode] = useState('');
  const [done, setDone] = useState('');
  const close = () => setOpen('');
  const start = (what) => () => { setDone(''); setOpen(what); };
  const row = (title, text, button, onClick, red) => (
    <li><div><b>{title}</b><p>{text}</p></div><button type="button" className={`k-pbtn k-pbtn-line${red ? ' k-red' : ''}`} onClick={onClick} disabled={task.busy}>{button}</button></li>
  );
  const few = account.recovery_codes_left < 3;
  return (
    <section className="k-acc-card" aria-labelledby="k-security">
      <div className="k-acc-head"><h2 id="k-security">{t('Security', 'Beveiliging')}</h2></div>
      {done && <p className="k-acc-ok" role="status">{done}</p>}
      {task.error && <p className="k-dlg-err" role="alert">{task.error}</p>}
      <ul className="k-acc-rows">
        {row(t('Two-step verification', 'Tweestapsverificatie'), t('Always on. New phone? Link the app again here.', 'Staat altijd aan. Nieuwe gsm? Koppel de app hier opnieuw.'), t('Link another app', 'Andere app koppelen'), start('app'))}
        {row(t('Recovery codes', 'Herstelcodes'), few ? t(`Only ${account.recovery_codes_left} left. Make new ones now.`, `Nog maar ${account.recovery_codes_left} over. Maak nu nieuwe.`) : t(`${account.recovery_codes_left} left.`, `Nog ${account.recovery_codes_left} over.`), t('Make new codes', 'Nieuwe codes maken'), start('codes'))}
        {row(t('Password', 'Wachtwoord'), t('Other devices are signed out when you change it.', 'Andere toestellen worden afgemeld als je het wijzigt.'), t('Change', 'Wijzigen'), start('password'))}
        {row(t('Other devices', 'Andere toestellen'), t('Signed in somewhere you should not be?', 'Nog ergens aangemeld waar het niet hoort?'), t('Sign out everywhere else', 'Overal elders afmelden'), () => task.run(async () => { setDone(''); await api('POST', '/signout-others'); setDone(t('All other devices are signed out.', 'Alle andere toestellen zijn afgemeld.')); }))}
        {row(t('Your data', 'Je gegevens'), t('Everything in your account, in one file.', 'Alles in je account, in één bestand.'), t('Download', 'Downloaden'), () => task.run(async () => downloadBlob(new Blob([JSON.stringify(await api('GET', '/export'), null, 2)], { type: 'application/json' }), '127-account.json')))}
        {row(t('Delete account', 'Account verwijderen'), t('Your profile, tools, results, badges and wishlists are deleted at once.', 'Je profiel, tools, resultaten, badges en verlanglijstjes worden meteen gewist.'), t('Delete', 'Verwijderen'), start('delete'), true)}
      </ul>

      {open === 'app' && !next && <ProofDialog title={t('Link another app', 'Andere app koppelen')} action={t('Next', 'Volgende')} onClose={close} onSend={async (f) => { setNext(await api('POST', '/app', f)); }} />}
      {open === 'app' && next && (
        <Dialog title={t('Link another app', 'Andere app koppelen')} onClose={() => { setNext(null); setCode(''); close(); }}>
          <form className="k-dlg-body" onSubmit={submit(() => app.run(async () => { await api('POST', '/app/confirm', { code }); setNext(null); setCode(''); close(); setDone(t('Your new app is linked. The old one no longer works.', 'Je nieuwe app is gekoppeld. De oude werkt niet meer.')); }))}>
            <ScanCode link={next.app_link} secret={next.secret} />
            <Code value={code} onChange={setCode} />
            <Submit task={app}>{t('Link this app', 'Deze app koppelen')}</Submit>
          </form>
        </Dialog>
      )}
      {open === 'codes' && <ProofDialog title={t('New recovery codes', 'Nieuwe herstelcodes')} text={t('Your old codes stop working.', 'Je oude codes werken dan niet meer.')} action={t('Make new codes', 'Nieuwe codes maken')} onClose={close} onSend={async (f) => { const r = await api('POST', '/recovery-codes', f); changeAccount({ recovery_codes_left: r.recovery_codes.length }); close(); onCodes(r.recovery_codes); }} />}
      {open === 'password' && <ProofDialog extra title={t('Change password', 'Wachtwoord wijzigen')} action={t('Save', 'Bewaren')} onClose={close} onSend={async (f) => { await api('PUT', '/password', f); close(); setDone(t('Your password is changed.', 'Je wachtwoord is gewijzigd.')); }} />}
      {open === 'delete' && <ProofDialog danger title={t('Delete account', 'Account verwijderen')} text={t('This cannot be undone.', 'Dit kan niet ongedaan worden gemaakt.')} action={t('Delete for good', 'Definitief verwijderen')} onClose={close} onSend={async (f) => { await api('POST', '/delete', f); setAccount(null); }} />}
    </section>
  );
};

const Profile = ({ account }) => {
  const t = useT();
  const task = useTask();
  const [name, setName] = useState(account.name);
  const [edit, setEdit] = useState(false);
  const pick = (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) task.run(async () => changeAccount(await api('PUT', '/photo', await squarePhoto(file))));
  };
  return (
    <div className="k-acc-me">
      <label className="k-acc-photo" title={t('Change photo', 'Foto wijzigen')}>
        <Photo account={account} size={112} />
        <span className="k-acc-cam">{task.busy ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} aria-hidden="true" />}</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} disabled={task.busy} aria-label={t('Choose a profile photo', 'Kies een profielfoto')} data-testid="photo-input" />
      </label>
      <div>
        {edit ? (
          <form className="k-acc-name" onSubmit={submit(() => task.run(async () => { changeAccount(await api('PUT', '/name', { name })); setEdit(false); }))}>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required autoFocus aria-label={t('Your name', 'Je naam')} />
            <button type="submit" className="k-pbtn k-pbtn-amber" disabled={task.busy || !name.trim()}>{t('Save', 'Bewaren')}</button>
          </form>
        ) : <h1 data-testid="account-name">{account.name} <button type="button" onClick={() => { setName(account.name); setEdit(true); }} aria-label={t('Change name', 'Naam wijzigen')}><Pencil size={18} /></button></h1>}
        <p className="k-desc">{account.email}</p>
        {task.error && <p className="k-dlg-err" role="alert">{task.error}</p>}
        <div className="k-acc-row">
          {account.photo && <button type="button" className="k-back k-share" onClick={() => task.run(async () => changeAccount(await api('DELETE', '/photo')))}><Trash2 className="k-ico" aria-hidden="true" /> {t('Remove photo', 'Foto verwijderen')}</button>}
          <button type="button" className="k-back k-share" data-testid="signout" onClick={() => task.run(async () => { await api('POST', '/signout'); setAccount(null); })}>{t('Sign out', 'Afmelden')}</button>
        </div>
      </div>
    </div>
  );
};

const AccountPage = () => {
  const t = useT();
  const lang = useLang();
  const account = useAccount();
  const [view, setView] = useState('signin');
  const [codes, setCodes] = useState(null);
  const [suggest, setSuggest] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [savedNow, setSavedNow] = useState(0);
  const [saveError, setSaveError] = useState('');

  useEffect(() => { setWaiting(hasPending()); if (window.location.hash === '#new') setView('signup'); }, []);
  // A result that was waiting for this: save it as soon as someone is signed in.
  useEffect(() => {
    if (!account) return;
    moveFavoritesToAccount();
    const result = takePending();
    if (result) api('POST', '/results', result).then(() => setSavedNow((n) => n + 1), (e) => setSaveError(errorText(e.message, t)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account?.email]);

  const onIn = (who, recovery) => { setAccount(who); setCodes(recovery || null); setView('signin'); setWaiting(false); window.scrollTo(0, 0); };
  const Form = { signin: SignIn, signup: SignUp, reset: Reset }[view];

  return (
    <div className="k-site" lang={lang}>
      <SiteHeader onSuggest={() => setSuggest(true)} />
      <main>
        <section className="k-frame k-toolview">
          <div className="k-toolview-in">
            <Link href={localPath(lang, '/')} className="k-back"><ArrowLeft className="k-ico" aria-hidden="true" /> {t('All tools', 'Alle tools')}</Link>
            {account ? <Profile account={account} /> : (
              <>
                <h1>{t('Your account', 'Je account')}</h1>
                <p className="k-desc">{t('Save tools and results, find them again on all your devices and earn badges. The tools stay free without an account.', 'Bewaar tools en resultaten, vind ze terug op al je toestellen en verdien badges. De tools blijven gratis zonder account.')}</p>
                {FROM_127 && <p className="k-desc" data-testid="from-127">{t('This is the same account as on 127.be.', 'Dit is hetzelfde account als op 127.be.')}</p>}
              </>
            )}
          </div>
        </section>
        <div className="k-wrap k-acc" data-testid="account-page">
          {account === undefined ? <p className="k-acc-empty"><Loader2 className="animate-spin" aria-label={t('Loading', 'Laden')} /></p>
              : codes ? <div className="k-acc-card k-acc-narrow"><RecoveryCodes codes={codes} onDone={() => setCodes(null)} /></div>
                : account ? (
                  <>
                    {savedNow > 0 && <p className="k-acc-ok" role="status" data-testid="pending-saved">{t('Your result is saved.', 'Je resultaat is bewaard.')}</p>}
                    {saveError && <p className="k-dlg-err" role="alert">{saveError}</p>}
                    <div className="k-acc-grid"><Results first={savedNow} /><Tools account={account} /></div>
                    <Wishlists />
                    <Badges fresh={savedNow} />
                    <Security account={account} onCodes={(c) => { setCodes(c); window.scrollTo(0, 0); }} />
                  </>
                ) : (
                  <div className="k-acc-card k-acc-narrow">
                    {waiting && <p className="k-acc-ok">{t('Your result is ready. It is saved as soon as you are signed in.', 'Je resultaat staat klaar. We bewaren het zodra je aangemeld bent.')}</p>}
                    <Form key={view} go={setView} onIn={onIn} />
                  </div>
                )}
        </div>
      </main>
      <SiteFooter onSuggest={() => setSuggest(true)} />
      <ToolSuggestionModal isOpen={suggest} onClose={() => setSuggest(false)} />
    </div>
  );
};

export default AccountPage;
