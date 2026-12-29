'use client';
import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useLang, useT } from '../lib/i18n';
import Logo from '../site/Logo';
import Snow from '../site/Snow';
import { LESSONS, learnHref, searchLessons } from './registry';

/** On the homepage of the tools, right above all tools: the way to 127 Learn. */
const LearnBand = () => {
  const lang = useLang();
  const t = useT();
  return (
    <section className="k-frame k-learnband" aria-label="127 Learn">
      <Snow button={false} />
      <Logo learn ink="#0b0f19" slash="#f7f9fd" />
      <div className="k-learnband-text">
        <h2>{t('Set it up yourself, step by step.', 'Stel het zelf in, stap voor stap.')}</h2>
        <p>{t(`${LESSONS.length} tutorials to set up Microsoft, Google, iPhone and other software.`, `${LESSONS.length} tutorials om Microsoft, Google, iPhone en andere software in te stellen.`)}</p>
      </div>
      <Link href={learnHref(lang)} prefetch={false} className="k-btn" data-testid="to-learn">{t('Go to 127 Learn', 'Ga naar 127 Learn')} <ArrowRight className="k-ico" aria-hidden="true" /></Link>
    </section>
  );
};

/** Says how many tutorials match what someone searches among the tools. */
export const LearnFound = ({ query }) => {
  const lang = useLang();
  const t = useT();
  const n = searchLessons(query, lang).length;
  if (!n) return null;
  return (
    <p className="k-learnfound" data-testid="lessons-found">
      <Link href={`${learnHref(lang)}/?q=${encodeURIComponent(query)}`} prefetch={false}>{t(`${n} ${n === 1 ? 'tutorial' : 'tutorials'} about this in 127 Learn`, `${n} ${n === 1 ? 'tutorial' : 'tutorials'} hierover in 127 Learn`)}</Link>
    </p>
  );
};

export default LearnBand;
