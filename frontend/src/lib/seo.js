import { EN } from '@/tools/guides/en';
import { NL } from '@/tools/guides/nl';
import { localPath } from '@/lib/lang';
import { TOOLS, toolText } from '@/tools/registry';

export const ORIGIN = 'https://127.be';
const N = TOOLS.length;

export const SEO = {
  '/': {
    title: '127 | Every tool you need. On one page.',
    description: `${N} free online tools that run in your browser: QR codes, PDF and image tools, passwords, a decision wheel, Secret Santa, and screen, keyboard and webcam tests. No account needed.`,
  },
  '/tools': {
    title: `All ${N} tools | 127`,
    description: `All ${N} free tools of 127 on one page: everyday and fun tools, money and business, PDF, image, JSON, network and design tools. Most run entirely in your browser.`,
  },
  '/nl': {
    title: '127 | Elke tool die je nodig hebt. Op één pagina.',
    description: `${N} gratis online tools in je browser: QR-codes, PDF samenvoegen, foto’s verkleinen, lootjes trekken, btw berekenen, wachtwoorden en testen voor je scherm, toetsenbord en webcam. Zonder account.`,
  },
  '/nl/tools': {
    title: `Alle ${N} tools | 127`,
    description: `Alle ${N} gratis tools van 127 op één pagina: dagelijkse en leuke tools, geld en zaken, PDF, afbeeldingen, domeinen en netwerken. De meeste werken volledig in je browser.`,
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

const slash = (path) => (path.endsWith('/') ? path : `${path}/`);
export const toolPath = (tool, lang = 'en') => slash(localPath(lang, `/tools/${tool.id}`));

/** Both language versions of a page, given its English path. */
export const languagesOf = (path) => ({ en: slash(path), nl: slash(localPath('nl', path)), 'x-default': slash(path) });

export const toolSeo = (tool, lang) => {
  const guide = (lang === 'nl' ? NL : EN)[tool.id];
  const { name, description } = toolText(tool, lang);
  return {
    title: `${guide ? guide.title : name} | 127`,
    description: `${description} ${lang === 'nl' ? 'Gratis, zonder account en in je browser.' : 'Free, without signing up, in your browser.'}`,
  };
};

/** Title, description, canonical address, language versions and sharing tags of one page. */
export const pageMetadata = (path, { title, description }, { lang = 'en', languages } = {}) => {
  const image = { url: lang === 'nl' ? '/img/og-nl.png' : '/img/og.png', width: 1200, height: 630, alt: SEO[lang === 'nl' ? '/nl' : '/'].title };
  return {
    title,
    description,
    alternates: { canonical: slash(path), languages },
    openGraph: { title, description, url: slash(path), type: 'website', siteName: '127', locale: lang === 'nl' ? 'nl_BE' : 'en_GB', images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
};

export const websiteLd = (lang = 'en') => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: '127',
  url: ORIGIN + slash(localPath(lang, '/')),
  inLanguage: lang,
  description: SEO[localPath(lang, '/')].description,
  publisher: { '@type': 'Organization', name: 'Koodh', url: 'https://koodh.com' },
});

const inLang = (lang) => TOOLS.filter((t) => lang === 'en' || t.nl);

export const toolListLd = (lang = 'en') => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: SEO[localPath(lang, '/tools')].title,
  numberOfItems: inLang(lang).length,
  itemListElement: inLang(lang).map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: toolText(t, lang).name, url: ORIGIN + toolPath(t, lang) })),
});

const APP_CATEGORY = {
  Everyday: 'UtilitiesApplication', Fun: 'GameApplication', 'Money & Business': 'BusinessApplication', Testers: 'UtilitiesApplication',
  Files: 'UtilitiesApplication', Media: 'MultimediaApplication', Text: 'UtilitiesApplication', Design: 'DesignApplication',
};

export const toolLd = (tool, lang = 'en') => {
  const { name, description } = toolText(tool, lang);
  const url = ORIGIN + toolPath(tool, lang);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name,
        description,
        applicationCategory: APP_CATEGORY[tool.category] || 'DeveloperApplication',
        operatingSystem: 'Any (web browser)',
        inLanguage: lang,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        url,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '127', item: ORIGIN + slash(localPath(lang, '/')) },
          { '@type': 'ListItem', position: 2, name, item: url },
        ],
      },
    ],
  };
};
