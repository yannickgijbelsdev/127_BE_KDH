import { TOOLS } from '@/tools/registry';

export const ORIGIN = 'https://127.be';
const N = TOOLS.length;

export const SEO = {
  '/': {
    title: '127 | Every tool you need. On one page.',
    description: `Every tool you need. On one page. ${N} free online tools that run in your browser: converters, PDF and image tools, password generator, screen, printer and webcam testers. Made by Koodh.`,
  },
  '/tools': {
    title: `All ${N} tools | 127`,
    description: `All ${N} free tools of 127 on one page: JSON/YAML, JWT, hashing, formatters, regex, PDF, image, network and design tools. Most run entirely in your browser.`,
  },
  '/privacy': {
    title: 'Privacy policy | 127',
    description: 'What 127 does with your data, why, and what you can do about it.',
  },
  '/terms': {
    title: 'Terms of use | 127',
    description: 'The terms for using 127, a website of the Koodh family.',
  },
};

export const toolPath = (tool) => `/tools/${tool.id}/`;

/** Title, description, canonical address and sharing tags of one page. */
export const pageMetadata = (path, { title, description }) => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: 'website', siteName: '127' },
  twitter: { card: 'summary', title, description },
});

export const websiteLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: '127',
  url: ORIGIN,
  description: SEO['/'].description,
  potentialAction: {
    '@type': 'SearchAction',
    target: `${ORIGIN}/tools/?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
};

export const toolListLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Developer Toolbox',
  numberOfItems: N,
  itemListElement: TOOLS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, url: ORIGIN + toolPath(t) })),
};

export const toolLd = (tool) => ({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: tool.name,
  description: tool.description,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Any (web browser)',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  url: ORIGIN + toolPath(tool),
});
