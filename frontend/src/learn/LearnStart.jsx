import React from 'react';
import Link from 'next/link';
import { EN } from './en';
import { NL } from './nl';
import LearnHome from './LearnHome';
import LearnShell from './LearnShell';
import LessonSteps from './LessonSteps';
import Rich from './Rich';
import { getLesson, lessonHref, lessonText } from './registry';

const TRY = getLesson('gmail-signature');
const STEPS = 3;

/** The start page, with the first steps of a real tutorial to tick off in the hero. */
const LearnStart = ({ lang }) => {
  const [part] = (lang === 'nl' ? NL : EN)[TRY.id].parts;
  return (
    <LearnShell>
      <LearnHome>
        <h2>{lessonText(TRY, lang).name}</h2>
        <LessonSteps parts={[{ steps: part.steps.slice(0, STEPS).map((s) => <Rich key={s} text={s} lang={lang} />) }]} />
        <Link href={lessonHref(TRY, lang)} prefetch={false} className="k-btn">{lang === 'nl' ? `Bekijk alle ${part.steps.length} stappen` : `See all ${part.steps.length} steps`}</Link>
      </LearnHome>
    </LearnShell>
  );
};

export default LearnStart;
