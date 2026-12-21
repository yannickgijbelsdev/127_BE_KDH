import { ORIGIN, languagesOf } from '@/lib/seo';
import { TOOLS } from '@/tools/registry';

export const dynamic = 'force-static';

const both = (path) => {
  const { en, nl } = languagesOf(path);
  const alternates = { languages: { en: ORIGIN + en, nl: ORIGIN + nl } };
  return [{ url: ORIGIN + en, alternates }, { url: ORIGIN + nl, alternates }];
};

export default function sitemap() {
  return [
    ...both('/'),
    ...both('/tools'),
    ...TOOLS.flatMap((t) => (t.nl ? both(`/tools/${t.id}`) : [{ url: `${ORIGIN}/tools/${t.id}/` }])),
    { url: `${ORIGIN}/privacy/` },
    { url: `${ORIGIN}/terms/` },
  ];
}
