import React from 'react';
import { useT } from '../lib/i18n';
import { LevelIcon, Shield } from './Emblem';

// How many badges each level takes is in backend/badges.py. A level never drops.
export const LEVEL_NAMES = [['Newbie', 'Newbie'], ['Beginner', 'Beginner'], ['Skilled', 'Gevorderd'], ['Expert', 'Expert'], ['Master', 'Meester']];

/** The level of someone, as a label on the profile photo. */
export const LevelLabel = ({ level }) => {
  const t = useT();
  return LEVEL_NAMES[level] ? <span className={`k-level k-level-${level}`} data-testid={`level-${level}`}><LevelIcon level={level} />{t(...LEVEL_NAMES[level])}</span> : null;
};

/** All levels with what they take, and where someone is now. */
export const Levels = ({ now, goals }) => {
  const t = useT();
  const need = (n) => (n ? `${n} ${n === 1 ? 'badge' : 'badges'}` : t('at the start', 'bij de start'));
  return (
    <ol className="k-levels" data-testid="levels">
      {goals.map((goal, i) => LEVEL_NAMES[i] && (
        <li key={goal} className={i <= now.level ? 'on' : undefined} aria-current={i === now.level ? 'step' : undefined}>
          <Shield level={i} on={i <= now.level} />
          <b>{t(...LEVEL_NAMES[i])}</b><small>{need(goal)}</small>
        </li>
      ))}
    </ol>
  );
};
