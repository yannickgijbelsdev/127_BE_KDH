import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Btn, CopyBtn, Input, Labeled, Note, Stat, Verdict, sub } from '../ui';
import { useLang, useT } from '../../lib/i18n';
import { useFinished } from '../../account/finished';
import { linkWith, readLink } from '../../lib/shareState';
import { EMPTY, addEvent, grade, parts, readEvents } from '../logic/siteTest';

export const COLORS = { ok: '#4ade80', warn: '#ffb224', bad: '#fca5a5', info: '#8ab4f8' };
const MARKS = { ok: '✓', warn: '!', bad: '✕', info: 'i' };
const line = '1px solid rgba(255,255,255,.08)';

export const Mark = ({ state }) => {
  const t = useT();
  const words = { ok: t('Good', 'Goed'), warn: t('Could be better', 'Kan beter'), bad: t('Weak', 'Zwak'), info: t('Does not count', 'Telt niet mee') };
  return (
    <span className="flex-none w-6 h-6 rounded-full grid place-items-center text-xs font-bold" style={{ background: COLORS[state], color: '#0b0f19' }}>
      <span aria-hidden="true">{MARKS[state]}</span><span className="sr-only">{words[state]}</span>
    </span>
  );
};

export const Coded = ({ children }) => parts(children).map(([text, code], i) => (code
  ? <code key={i} className="font-mono text-[#cfe1ff] px-1.5 py-0.5 rounded break-words" style={{ background: 'rgba(255,255,255,.1)', fontSize: '.92em' }}>{text}</code>
  : text));

const Ring = ({ score }) => {
  const length = 2 * Math.PI * 70;
  return (
    <svg viewBox="0 0 160 160" className="block w-44 h-44 mx-auto" role="img" aria-label={`${score} / 100`} data-testid="site-score" data-score={score}>
      <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="12" />
      {score > 0 && <circle cx="80" cy="80" r="70" fill="none" stroke={COLORS[grade(score)]} strokeWidth="12" strokeDasharray={`${(score / 100) * length} ${length}`} transform="rotate(-90 80 80)" />}
      <text x="80" y="92" textAnchor="middle" fontSize="50" fontWeight="700" fill="#fff">{score}</text>
      <text x="80" y="114" textAnchor="middle" fontSize="13" fill="rgba(255,255,255,.7)">/ 100</text>
    </svg>
  );
};

/** What is being tested right now: the steps, the files as they come in and the checks as they are done. */
export const Progress = ({ steps, files, checks, total }) => {
  const t = useT();
  return (
    <div className="space-y-4" data-testid="site-progress">
      <ol>
        {steps.map((s, i) => (
          <li key={s.id} className="flex gap-3 py-3" style={i ? { borderTop: line } : undefined} aria-current={s.state === 'busy' ? 'step' : undefined}>
            <span aria-hidden="true" className={`flex-none w-7 h-7 rounded-full grid place-items-center text-xs font-bold ${s.state === 'busy' ? 'motion-safe:animate-pulse' : ''}`} style={s.state === 'waiting' ? { ...sub, color: '#fff' } : { background: s.state === 'done' ? COLORS.ok : COLORS.warn, color: '#0b0f19' }}>{s.state === 'done' ? '✓' : i + 1}</span>
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-semibold text-white ${s.state === 'waiting' ? 'text-opacity-60' : ''}`}>{s.label}{s.detail && <span className="font-normal text-white text-opacity-70 break-all"> · {s.detail}</span>}</p>
              {s.state !== 'done' && <p className="text-xs text-white text-opacity-60">{s.about}</p>}
              {s.id === 'files' && s.state === 'busy' && total > 0 && (
                <>
                  <div className="mt-2 h-2" style={{ background: 'rgba(255,255,255,.1)' }}><div className="h-full" style={{ width: `${(files.length / total) * 100}%`, background: COLORS.warn }} /></div>
                  <ul className="mt-2 text-xs text-white text-opacity-80">
                    {files.slice(-4).reverse().map((f, n) => <li key={files.length - n} className="flex justify-between gap-3 py-0.5"><span className="truncate">{f.kind}: {f.name}</span><span className="flex-none">{f.status && f.status < 400 ? f.size : t('error', 'fout')}, {f.ms} ms</span></li>)}
                  </ul>
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
      {checks.length > 0 && (
        <div>
          <p className="text-xs text-white text-opacity-70 mb-2">{t(`${checks.length} points checked`, `${checks.length} punten nagekeken`)}</p>
          <ul className="flex flex-wrap gap-2">
            {checks.map((c) => <li key={c.id} className="flex items-center gap-2 rounded-full pl-1 pr-3 py-1 text-xs text-white" style={sub}><Mark state={c.state} />{c.title}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
};

const Improvements = ({ list }) => {
  const t = useT();
  const lang = useLang();
  const [all, setAll] = useState(false);
  const shown = all ? list : list.slice(0, 5);
  if (!list.length) return <Verdict state="ok" title={t('We found nothing to improve', 'We vonden niets om te verbeteren')} />;
  return (
    <section data-testid="site-improve">
      <h3 className="text-lg font-semibold text-white mb-1">{t('What to improve first', 'Wat je het best eerst verbetert')}</h3>
      <p className="text-sm text-white text-opacity-70 mb-3">{t('The points that win you the most are at the top.', 'Bovenaan staat waar je de meeste punten mee wint.')}</p>
      <ol className="space-y-3">
        {shown.map((x) => (
          <li key={x.id} className="rounded-xl p-4 flex gap-3" style={sub}>
            <Mark state={x.state} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap justify-between gap-x-3">
                <h4 className="text-white font-semibold">{x.title}</h4>
                <span className="text-sm font-semibold" style={{ color: COLORS.warn }}>+{x.cost.toLocaleString(lang === 'nl' ? 'nl-BE' : 'en-GB')} {x.cost === 1 ? t('point', 'punt') : t('points', 'punten')}</span>
              </div>
              <p className="text-sm text-white text-opacity-70 mt-1 break-words">{x.finding}</p>
              <p className="text-sm text-white mt-2 break-words"><Coded>{x.fix}</Coded></p>
            </div>
          </li>
        ))}
      </ol>
      {list.length > 5 && !all && <div className="mt-3"><Btn variant="secondary" onClick={() => setAll(true)} testid="site-all">{t(`Show all ${list.length}`, `Toon alle ${list.length}`)}</Btn></div>}
    </section>
  );
};

const Files = ({ files, leftOut }) => {
  const t = useT();
  if (!files.length) return null;
  return (
    <details className="rounded-xl p-4" style={sub} data-testid="site-files">
      <summary className="text-sm font-semibold text-white cursor-pointer">{t('How the files came in', 'Hoe de bestanden binnenkwamen')} ({files.length})</summary>
      <p className="mt-2 text-xs text-white text-opacity-70">{t('The bar shows when a file started and how long it took.', 'De balk toont wanneer een bestand begon en hoelang het duurde.')}{leftOut > 0 && ` ${t(`${leftOut} more files are not in this list.`, `Nog ${leftOut} bestanden staan niet in deze lijst.`)}`}</p>
      <ul className="mt-3">
        {files.map((f, i) => {
          const broken = !f.status || f.status >= 400;
          return (
            <li key={i} className="py-2" style={{ borderTop: line }}>
              <div className="flex justify-between gap-3 text-xs text-white"><span className="truncate" title={`${f.host} ${f.name}`}>{f.name} <span className="text-white text-opacity-60">{f.kind}, {f.host}</span></span><span className="flex-none" style={{ fontVariantNumeric: 'tabular-nums' }}>{broken ? `${t('error', 'fout')} ${f.status || ''}` : f.size}, {f.ms} ms</span></div>
              <div className="mt-1 h-1.5" aria-hidden="true" style={{ background: 'rgba(255,255,255,.08)' }}><div className="h-full" style={{ marginLeft: `${Math.min(f.from, 99)}%`, width: `${Math.min(f.width, 100 - Math.min(f.from, 99))}%`, background: broken ? COLORS.bad : COLORS.info }} /></div>
            </li>
          );
        })}
      </ul>
    </details>
  );
};

const Report = ({ r }) => {
  const t = useT();
  const name = r.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const word = { ok: t('This website is in good shape', 'Deze website is goed in orde'), warn: t('This website can do better', 'Deze website kan beter'), bad: t('This website needs work', 'Aan deze website is werk') }[grade(r.score)];
  const summary = [`${t('Website test', 'Websitetest')} ${name}: ${r.score}/100`, ...r.categories.map((c) => `${c.label}: ${c.score}`), '', ...r.improve.map((x) => `- ${x.title}: ${x.finding} ${x.fix}`)].join('\n');
  return (
    <div className="space-y-6" data-testid="site-result">
      <div className="grid md:grid-cols-2 gap-6 items-center">
        <div className="text-center">
          <Ring score={r.score} />
          <h3 className="mt-3 text-xl font-semibold text-white">{word}</h3>
          <p className="text-sm text-white text-opacity-70 break-all">{name}</p>
        </div>
        <dl className="space-y-4">
          {r.categories.map((c) => (
            <div key={c.id}>
              <div className="flex justify-between gap-3 text-sm text-white"><dt>{c.label} <span className="text-white text-opacity-60">({t('counts for', 'telt voor')} {c.share}%)</span></dt><dd className="font-semibold">{c.score}</dd></div>
              <div className="mt-1.5 h-2" aria-hidden="true" style={{ background: 'rgba(255,255,255,.1)' }}><div className="h-full" style={{ width: `${c.score}%`, background: COLORS[grade(c.score)] }} /></div>
            </div>
          ))}
        </dl>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{r.metrics.map((m) => <Stat key={m.id} big label={m.label} value={m.value} testid={`site-${m.id}`} />)}</div>
      {r.note && <Verdict state="info" title={t('Good to know', 'Goed om te weten')}><p>{r.note}</p></Verdict>}
      <Improvements list={r.improve} />
      <section>
        <h3 className="text-lg font-semibold text-white mb-3">{t('Everything we tested', 'Alles wat we getest hebben')}</h3>
        <div className="space-y-3">
          {r.categories.map((c) => {
            const own = r.checks.filter((x) => x.category === c.id);
            const good = own.filter((x) => x.state === 'ok').length;
            return (
              <details key={c.id} className="rounded-xl p-4" style={sub} data-testid={`site-checks-${c.id}`}>
                <summary className="text-sm font-semibold text-white cursor-pointer">{c.label} <span className="font-normal text-white text-opacity-70">({t(`${good} of ${own.length} good`, `${good} van ${own.length} goed`)})</span></summary>
                <ul className="mt-3">
                  {own.map((x) => (
                    <li key={x.id} className="flex gap-3 py-2.5" style={{ borderTop: line }}>
                      <Mark state={x.state} />
                      <div className="min-w-0"><p className="text-sm font-semibold text-white">{x.title}</p><p className="text-sm text-white text-opacity-70 break-words"><Coded>{x.finding}</Coded></p></div>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
          <Files files={r.files} leftOut={r.left_out} />
        </div>
      </section>
      <div className="flex flex-wrap gap-3"><CopyBtn text={summary} label={t('Copy the report', 'Kopieer het rapport')} testid="site-copy" /></div>
      <Note>{t('Our server measures one page, without a real browser. The speed on your phone can be different.', 'Onze server meet één pagina, zonder echte browser. Op je telefoon kan de snelheid anders zijn.')}</Note>
    </div>
  );
};

const SiteTest = () => {
  const t = useT();
  const lang = useLang();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [test, setTest] = useState(EMPTY);
  useFinished(!busy && !test.error && test.result);
  const stop = useRef(null);
  useEffect(() => () => stop.current?.abort(), []);

  const run = useCallback(async (input) => {
    const url = input.trim();
    if (!url) return;
    stop.current?.abort();
    const own = new AbortController();
    stop.current = own;
    const failed = (error) => setTest((s) => ({ ...s, error }));
    setTest(EMPTY);
    setBusy(true);
    try {
      const res = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/site-test`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url, lang }), signal: own.signal });
      if (res.status === 429) failed(t('It is busy, or this website was just tested a few times. Wait a minute.', 'Het is druk, of deze website is net al een paar keer getest. Wacht een minuut.'));
      else if (!res.ok) throw new Error(res.status);
      else {
        let ended = false;
        await readEvents(res.body, (e) => {
          if (own.signal.aborted) return;
          ended = ended || e.type === 'result' || e.type === 'error';
          if (e.type === 'result') window.history.replaceState(null, '', linkWith('u', url));
          setTest((s) => addEvent(s, e));
        });
        if (!ended) throw new Error('cut off');
      }
    } catch {
      if (own.signal.aborted) return;
      failed(t('The test stopped halfway. Check your connection and try again.', 'De test is halverwege gestopt. Controleer je verbinding en probeer het opnieuw.'));
    }
    if (stop.current === own) setBusy(false);
  }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const asked = readLink('u');
    if (typeof asked === 'string') { setText(asked); run(asked); }
  }, [run]);

  const now = test.steps.find((s) => s.state === 'busy');
  return (
    <div className="space-y-6">
      <form className="flex flex-col sm:flex-row gap-3 sm:items-end" onSubmit={(e) => { e.preventDefault(); run(text); }}>
        <div className="flex-1"><Labeled label={t('Address of the website', 'Adres van de website')}><Input value={text} onChange={setText} placeholder={t('example.com', 'voorbeeld.be')} testid="site-url" /></Labeled></div>
        <Btn type="submit" disabled={busy || !text.trim()} testid="site-run">{busy ? t('Testing…', 'Bezig met testen…') : t('Test', 'Test')}</Btn>
      </form>
      <p role="status" className="sr-only">{busy ? now?.label : test.result ? `${t('Done', 'Klaar')}: ${test.result.score} / 100` : ''}</p>
      {test.error && <div role="alert"><Verdict state="bad" title={test.error} testid="site-error" /></div>}
      {!test.error && !test.result && busy && <Progress {...test} />}
      {test.result && <Report r={test.result} />}
    </div>
  );
};

export default SiteTest;
