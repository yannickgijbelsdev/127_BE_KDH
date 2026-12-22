import { ORIGIN, languagesOf } from '@/lib/seo';
import { LESSONS } from '@/learn/registry';
import { TOOLS } from '@/tools/registry';

export const dynamic = 'force-static';

const both = (path) => {
  const { en, nl } = languagesOf(path);
  const alternates = { languages: { nl: ORIGIN + nl, en: ORIGIN + en } };
  return [{ url: ORIGIN + nl, alternates }, { url: ORIGIN + en, alternates }];
};

export default function sitemap() {
  return ['/', '/tools', ...TOOLS.map((t) => `/tools/${t.id}`), '/learn', ...LESSONS.map((l) => `/learn/${l.id}`), '/privacy', '/terms'].flatMap(both);
}
