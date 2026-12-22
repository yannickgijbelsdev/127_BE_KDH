import React from 'react';
import Link from 'next/link';
import { lessonHref, lessonText, lessonsForTool } from '@/learn/registry';
import { EN } from '@/tools/guides/en';
import { NL } from '@/tools/guides/nl';
import { relatedTools, toolHref, toolText } from '@/tools/registry';

/** The short manual under a tool: steps, questions and related tools. Plain HTML, so search engines read it too. */
const ToolGuide = ({ tool, lang }) => {
  const t = (en, nl) => (lang === 'nl' ? nl : en);
  const lessons = lessonsForTool(tool.id).slice(0, 4);
  const guide = (lang === 'nl' ? NL : EN)[tool.id];
  return (
    <section className="k-wrap k-guide">
      {guide && (
        <div className="k-guide-in">
          <div>
            <h2>{t('How it works', 'Zo werkt het')}</h2>
            <ol className="k-steps">{guide.how.map((s) => <li key={s}>{s}</li>)}</ol>
          </div>
          <div>
            <h2>{t('Questions', 'Veelgestelde vragen')}</h2>
            {guide.faq.map(([q, a], i) => (
              <details key={q} className="k-faq" open={i === 0}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      )}
      <nav aria-labelledby="k-related" className="k-related">
        <h2 id="k-related">{t('Also handy', 'Ook handig')}</h2>
        <ul>
          {relatedTools(tool).map((x) => (
            <li key={x.id}><Link href={toolHref(x, lang)} prefetch={false}>{toolText(x, lang).name}</Link></li>
          ))}
        </ul>
      </nav>
      {lessons.length > 0 && (
        <nav aria-labelledby="k-lessons" className="k-related">
          <h2 id="k-lessons">{t('Learn how', 'Stap voor stap uitgelegd')}</h2>
          <ul>
            {lessons.map((x) => (
              <li key={x.id}><Link href={lessonHref(x, lang)} prefetch={false}>{lessonText(x, lang).name}</Link></li>
            ))}
          </ul>
        </nav>
      )}
    </section>
  );
};

export default ToolGuide;
