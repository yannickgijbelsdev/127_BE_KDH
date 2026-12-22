'use client';
import React from 'react';
import Link from 'next/link';
import { useLang, useT } from '../lib/i18n';
import { localPath } from '../lib/lang';
import LessonCard from './LessonCard';
import { LESSONS, getLesson, searchLessons } from './registry';

const SHOWN = ['outlook-signature', 'microsoft-authenticator', 'onedrive-restore', 'windows-printer'];

/** On the homepage: a few tutorials and the way to all of them. */
const LearnBand = () => {
  const lang = useLang();
  const t = useT();
  return (
    <section className="k-wrap k-learnband" aria-labelledby="k-learnband">
      <div className="k-tools-head">
        <h2 id="k-learnband">127 Learn</h2>
        <p>{t('Step-by-step tutorials for Microsoft, Google, iPhone and other software, in plain language.', 'Tutorials, stap voor stap, voor Microsoft, Google, iPhone en andere software. In gewone taal.')}</p>
      </div>
      <ul className="k-grid">{SHOWN.map(getLesson).map((l) => <LessonCard key={l.id} lesson={l} />)}</ul>
      <p><Link href={localPath(lang, '/learn')} prefetch={false} className="k-btn" data-testid="all-lessons">{t(`See all ${LESSONS.length} tutorials`, `Bekijk alle ${LESSONS.length} tutorials`)}</Link></p>
    </section>
  );
};

/** Tutorials that match what someone searches on the homepage, above the tools. */
export const LearnFound = ({ query }) => {
  const lang = useLang();
  const found = searchLessons(query, lang).slice(0, 4);
  if (!found.length) return null;
  return (
    <div className="k-group k-learnfound" data-testid="lessons-found">
      <h3 className="k-group-h">Tutorials</h3>
      <ul className="k-grid">{found.map((l) => <LessonCard key={l.id} lesson={l} />)}</ul>
    </div>
  );
};

export default LearnBand;
