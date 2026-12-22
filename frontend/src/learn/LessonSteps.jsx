'use client';
import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { useT } from '../lib/i18n';
import { logPageVisit } from '../utils/analytics';

/**
 * The steps, which can be ticked off while following along. Ticks are not stored.
 * parts: [{ title, steps: [rendered step, …] }]
 */
const LessonSteps = ({ id, name, parts }) => {
  const t = useT();
  const [done, setDone] = useState({});
  useEffect(() => { if (id) logPageVisit(`learn/${id}`, name); }, [id, name]);
  return parts.map((part, p) => (
    <section key={part.title || p} className="k-lesson-part">
      {part.title && <h2>{part.title}</h2>}
      <ol className="k-steps k-lesson-steps">
        {part.steps.map((step, i) => {
          const key = `${p}-${i}`;
          return (
            <li key={key} className={done[key] ? 'done' : undefined}>
              <div>{step}</div>
              <button type="button" aria-pressed={!!done[key]} aria-label={t(`Step ${i + 1} done`, `Stap ${i + 1} gedaan`)} title={t('Tick off this step', 'Vink deze stap af')} onClick={() => setDone({ ...done, [key]: !done[key] })}><Check className="k-ico" aria-hidden="true" /></button>
            </li>
          );
        })}
      </ol>
    </section>
  ));
};

export default LessonSteps;
