import React from 'react';
import Link from 'next/link';
import { Globe } from 'lucide-react';
import { usePath } from '@/lib/usePath';
import { useLang } from '../lib/i18n';
import { basePath, localPath } from '../lib/lang';
import { getLesson } from '../learn/registry';
import { getTool } from '../tools/registry';

const LangSwitch = () => {
  const lang = useLang();
  // The page the language switch stays on, or the homepage when this page does not exist.
  const base = basePath(usePath());
  const page = ['/tools', '/learn', '/privacy', '/terms', '/account'].includes(base) || getTool(base.replace('/tools/', '')) || getLesson(base.replace('/learn/', '')) ? base : '/';
  return (
    <div className="k-lang" role="group" aria-label="Taal / Language">
      <Globe className="k-ico" aria-hidden="true" />
      {[['nl', 'Nederlands'], ['en', 'English']].map(([l, name]) => (
        <Link key={l} href={localPath(l, page)} prefetch={false} hrefLang={l} lang={l} title={name} aria-label={name} aria-current={l === lang ? 'true' : undefined} data-testid={`lang-${l}`}>{l.toUpperCase()}</Link>
      ))}
    </div>
  );
};

export default LangSwitch;
