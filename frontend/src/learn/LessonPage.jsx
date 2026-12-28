import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Clock, TriangleAlert } from 'lucide-react';
import { getTool, toolHref, toolText } from '@/tools/registry';
import { EN } from './en';
import { NL } from './nl';
import LearnShell from './LearnShell';
import LessonSteps from './LessonSteps';
import Rich from './Rich';
import Snow from '../site/Snow';
import { groupName, learnHref, lessonHref, lessonText, relatedLessons } from './registry';

const host = (url) => new URL(url).host.replace(/^www\./, '');

/** One tutorial. Built on the server, so only the text of this one goes to the browser. */
const LessonPage = ({ lesson, lang }) => {
  const t = (en, nl) => (lang === 'nl' ? nl : en);
  const { name, description } = lessonText(lesson, lang);
  const { need, warn, parts, faq } = (lang === 'nl' ? NL : EN)[lesson.id];
  const checked = new Intl.DateTimeFormat(lang === 'nl' ? 'nl-BE' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(lesson.checked));
  return (
    <LearnShell>
      <section className="k-frame k-toolview k-learntop" aria-labelledby="lesson-title">
        <Snow />
        <div className="k-toolview-in">
          <Link href={learnHref(lang)} className="k-back" data-testid="back-to-learn"><ArrowLeft className="k-ico" aria-hidden="true" /> {t('All tutorials', 'Alle tutorials')}</Link>
          <div>
            <span className="k-tag">{groupName(lesson.group, lang)}</span>
            <h1 id="lesson-title">{name}</h1>
            <p className="k-desc">{description}</p>
            <p className="k-lesson-time"><Clock className="k-ico" aria-hidden="true" /> {t(`About ${lesson.minutes} minutes`, `Ongeveer ${lesson.minutes} minuten`)}</p>
          </div>
        </div>
      </section>

      <div className="k-wrap k-lesson">
        <article className="k-lesson-body">
          {warn && <p className="k-lesson-warn"><TriangleAlert className="k-ico" aria-hidden="true" /><span><Rich text={warn} lang={lang} /></span></p>}
          <LessonSteps id={lesson.id} name={name} parts={parts.map((p) => ({ title: p.title, steps: p.steps.map((s) => <Rich key={s} text={s} lang={lang} />) }))} />
          <section className="k-lesson-part">
            <h2>{t('Questions', 'Veelgestelde vragen')}</h2>
            {faq.map(([q, a]) => (
              <details key={q} className="k-faq">
                <summary>{q}</summary>
                <p><Rich text={a} lang={lang} /></p>
              </details>
            ))}
          </section>
          <p className="k-lesson-src">
            {t('Sources', 'Bronnen')}: {lesson.sources.map((s, i) => <React.Fragment key={s.en}>{i > 0 && ', '}<a href={s[lang]} target="_blank" rel="noopener noreferrer">{host(s[lang])}{lesson.sources.length > 1 ? ` (${i + 1})` : ''}</a></React.Fragment>)}.{' '}
            {t(`Checked on ${checked}. A menu can have a slightly different name in your version.`, `Nagekeken op ${checked}. In jouw versie kan een menu net anders heten.`)}
          </p>
        </article>
        <aside className="k-lesson-side">
          <div>
            <h2>{t('What you need', 'Dit heb je nodig')}</h2>
            <ul className="k-lesson-need">{need.map((n) => <li key={n}><Rich text={n} lang={lang} /></li>)}</ul>
          </div>
          {lesson.tools.length > 0 && (
            <div>
              <h2>{t('Handy tools', 'Handige tools')}</h2>
              <ul>{lesson.tools.map(getTool).map((x) => <li key={x.id}><Link href={toolHref(x, lang)} prefetch={false}>{toolText(x, lang).name}</Link></li>)}</ul>
            </div>
          )}
          <div>
            <h2>{t('More tutorials', 'Meer tutorials')}</h2>
            <ul>{relatedLessons(lesson).map((x) => <li key={x.id}><Link href={lessonHref(x, lang)} prefetch={false}>{lessonText(x, lang).name}</Link></li>)}</ul>
          </div>
        </aside>
      </div>
    </LearnShell>
  );
};

export default LessonPage;
