import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Bookmark, CalendarDays, Compass, Heart, Lock, Share2, Wrench, X } from 'lucide-react';
import { useLang, useT } from '../lib/i18n';
import { localPath } from '../lib/lang';
import { getTool, toolHref, toolText } from '../tools/registry';
import { api, changeAccount, onNewBadges } from './store';
import { LEVEL_NAMES, LevelLabel, Levels } from './Level';
import { errorText } from './texts';

// The goals are in backend/badges.py. Here is how each kind is called and shown.
const KINDS = {
  uses: { icon: Wrench, name: ['Doer', 'Doener'], todo: (n) => [`Use tools ${n} times`, `Gebruik ${n} keer een tool`] },
  fan: { icon: Heart, name: ['Fan', 'Fan'], todo: (n) => [`Use the same tool ${n} times`, `Gebruik ${n} keer dezelfde tool`] },
  tools: { icon: Compass, name: ['Explorer', 'Ontdekker'], todo: (n) => [`Use ${n} different tools`, `Gebruik ${n} verschillende tools`] },
  shares: { icon: Share2, name: ['Sharer', 'Deler'], todo: (n) => (n === 1 ? ['Share a tool', 'Deel een tool'] : [`Share tools ${n} times`, `Deel ${n} keer een tool`]) },
  days: { icon: CalendarDays, name: ['Regular', 'Vaste gast'], todo: (n) => [`Use a tool on ${n} days`, `Gebruik op ${n} dagen een tool`] },
  saved: { icon: Bookmark, name: ['Collector', 'Verzamelaar'], todo: (n) => (n === 1 ? ['Save a result', 'Bewaar een resultaat'] : [`Keep ${n} saved results`, `Bewaar ${n} resultaten`]) },
};
const LEVELS = [['bronze', 'brons'], ['silver', 'zilver'], ['gold', 'goud']];

/** A badge leans like the slash in the logo. level: 1 to 3, or 0 when it is not earned yet. */
const Medal = ({ kind, level }) => {
  const Icon = level ? KINDS[kind].icon : Lock;
  return <span className={`k-medal k-medal-${level}`} aria-hidden="true"><Icon className="k-ico" /></span>;
};

const Kind = ({ kind, value, goals, earned }) => {
  const t = useT();
  const lang = useLang();
  const { name, todo } = KINDS[kind];
  const next = earned.findIndex((e) => !e);
  const day = (e) => new Date(e).toLocaleDateString(lang === 'nl' ? 'nl-BE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <li data-testid={`badge-${kind}`}>
      <b>{t(...name)}</b>
      <ul>
        {goals.map((goal, i) => (
          <li key={goal} className={earned[i] ? 'on' : undefined} title={earned[i] ? t(`Earned on ${day(earned[i])}`, `Verdiend op ${day(earned[i])}`) : t(...todo(goal))}>
            <Medal kind={kind} level={earned[i] ? i + 1 : 0} />
            <span>{t(...LEVELS[i])}</span>
            <span className="sr-only">{earned[i] ? t(', earned', ', verdiend') : t(', not earned yet', ', nog niet verdiend')}</span>
          </li>
        ))}
      </ul>
      {next < 0 ? <p>{t('You have them all.', 'Je hebt ze allemaal.')}</p> : (
        <>
          <p>{t(...todo(goals[next]))}</p>
          <div className="k-badge-bar" aria-hidden="true"><i style={{ width: `${Math.min(100, (value / goals[next]) * 100)}%` }} /></div>
          <small>{t(`${Math.min(value, goals[next])} of ${goals[next]}`, `${Math.min(value, goals[next])} van ${goals[next]}`)}</small>
        </>
      )}
    </li>
  );
};

/** On the account page. fresh changes when there may be something new. */
const Badges = ({ fresh }) => {
  const t = useT();
  const lang = useLang();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let here = true;
    api('GET', '/badges').then((d) => { if (here) { setData(d); changeAccount({ level: d.level }); } }, (e) => here && setError(errorText(e.message, t)));
    return () => { here = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fresh]);
  const all = (data?.badges || []).filter((b) => KINDS[b.kind]);
  const have = all.flatMap((b) => b.earned).filter(Boolean).length;
  const most = (data?.most_used || []).map((m) => ({ ...m, tool: getTool(m.tool) })).filter((m) => m.tool);
  const times = (n) => t(n === 1 ? 'used once' : `used ${n} times`, `${n} keer gebruikt`);
  return (
    <section className="k-acc-card" aria-labelledby="k-badges" data-testid="badges">
      <div className="k-acc-head"><h2 id="k-badges">{t('My badges', 'Mijn badges')} {data && <small>{t(`${have} of ${all.length * 3}`, `${have} van ${all.length * 3}`)}</small>}</h2></div>
      {error && <p className="k-dlg-err" role="alert">{error}</p>}
      <p className="k-acc-empty">{t('You earn badges by using, sharing and saving tools while you are signed in. The more badges, the higher the level with your photo.', 'Je verdient badges door tools te gebruiken, te delen en te bewaren terwijl je aangemeld bent. Hoe meer badges, hoe hoger het niveau bij je foto.')}</p>
      {data?.levels && <Levels now={data.level} goals={data.levels} />}
      <ul className="k-badges">{all.map((b) => <Kind key={b.kind} {...b} />)}</ul>
      {most.length > 0 && (
        <div className="k-most">
          <h3>{t('Your most used tools', 'Je meest gebruikte tools')}</h3>
          <ol data-testid="most-used">
            {most.map((m) => (
              <li key={m.tool.id}>
                <Link href={toolHref(m.tool, lang)} prefetch={false}>{toolText(m.tool, lang).name}</Link>
                <span>{times(m.uses)}{m.shares > 0 && t(`, shared ${m.shares === 1 ? 'once' : `${m.shares} times`}`, `, ${m.shares} keer gedeeld`)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
};

/** Says for a moment that a badge is earned, on the page of a tool. */
export const NewBadge = () => {
  const t = useT();
  const lang = useLang();
  const [queue, setQueue] = useState([]);
  useEffect(() => onNewBadges((ids) => setQueue((q) => [...q, ...ids])), []);
  const [kind, level] = (queue[0] || '').split('-');
  const known = kind === 'level' ? LEVEL_NAMES[level] : KINDS[kind];
  useEffect(() => {
    if (!queue.length) return undefined;
    const timer = setTimeout(() => setQueue((q) => q.slice(1)), known ? 7000 : 0);
    return () => clearTimeout(timer);
  }, [queue, known]);
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className="k-newbadge-at" role="status">
      {known && (
        <div className="k-newbadge" key={queue[0]} data-testid="new-badge">
          {kind === 'level' ? <LevelLabel level={Number(level)} /> : <Medal kind={kind} level={Number(level)} />}
          <p><b>{kind === 'level' ? t(`You are now ${known[0]}`, `Je bent nu ${known[1]}`) : <>{t('New badge', 'Nieuwe badge')}: {t(...known.name)}, {t(...LEVELS[level - 1])}</>}</b><Link href={localPath(lang, '/account')}>{t('See your badges', 'Bekijk je badges')}</Link></p>
          <button type="button" onClick={() => setQueue((q) => q.slice(1))} aria-label={t('Close', 'Sluiten')}><X size={18} /></button>
        </div>
      )}
    </div>, document.body);
};

export default Badges;
