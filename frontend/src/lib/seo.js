import { EN } from '@/tools/guides/en';
import { NL } from '@/tools/guides/nl';
import { localPath } from '@/lib/lang';
import { LESSONS, groupName, lessonHref, lessonText } from '@/learn/registry';
import { TOOLS, toolText } from '@/tools/registry';

export const ORIGIN = 'https://127.be';
const N = TOOLS.length;

// The title of the site. It stays in English on the Dutch homepage too, on purpose.
const TITLE = '127 | Every tool you need. On one page.';

export const SEO = {
  nl: {
    '/': { title: TITLE, description: `${N} gratis online tools in je browser: QR-codes, PDF samenvoegen, foto’s verkleinen, lootjes trekken, btw berekenen, wachtwoorden en testen voor je scherm, toetsenbord en webcam. Zonder account.` },
    '/tools': { title: `Alle ${N} tools | 127`, description: `Alle ${N} gratis tools van 127 op één pagina: dagelijkse en leuke tools, geld en zaken, PDF, afbeeldingen, domeinen en netwerken. De meeste werken volledig in je browser.` },
    '/learn': { title: '127 Learn: tutorials voor Microsoft 365, Windows en meer', description: `${LESSONS.length} gratis tutorials, stap voor stap: Outlook, OneDrive, Teams, Microsoft 365, Windows, Gmail, iPhone en wachtwoorden instellen. In gewone taal.` },
    '/privacy': { title: 'Privacybeleid | 127', description: 'Wat 127 met je gegevens doet, waarom, en wat jij eraan kunt veranderen.' },
    '/account': { title: 'Je account | 127', description: 'Bewaar tools en resultaten en vind ze terug op al je toestellen.' },
    '/terms': { title: 'Gebruiksvoorwaarden | 127', description: 'De voorwaarden om 127 te gebruiken, een website van de Koodh-familie.' },
  },
  en: {
    '/': { title: TITLE, description: `${N} free online tools that run in your browser: QR codes, PDF and image tools, passwords, a decision wheel, Secret Santa, and screen, keyboard and webcam tests. No account needed.` },
    '/tools': { title: `All ${N} tools | 127`, description: `All ${N} free tools of 127 on one page: everyday and fun tools, money and business, PDF, image, JSON, network and design tools. Most run entirely in your browser.` },
    '/learn': { title: '127 Learn: tutorials for Microsoft 365, Windows and more', description: `${LESSONS.length} free step-by-step tutorials: set up Outlook, OneDrive, Teams, Microsoft 365, Windows, Gmail, iPhone and passwords. In plain language.` },
    '/privacy': { title: 'Privacy policy | 127', description: 'What 127 does with your data, why, and what you can do about it.' },
    '/account': { title: 'Your account | 127', description: 'Save tools and results and find them again on all your devices.' },
    '/terms': { title: 'Terms of use | 127', description: 'The terms for using 127, a website of the Koodh family.' },
  },
};

const slash = (path) => (path.endsWith('/') ? path : `${path}/`);
const toolPath = (tool, lang) => slash(localPath(lang, `/tools/${tool.id}`));

/** Both language versions of a page, given its address without a language. */
export const languagesOf = (path) => ({ nl: slash(path), en: slash(localPath('en', path)), 'x-default': slash(path) });

/** Title, description, canonical address, language versions and sharing tags of one page. */
export const pageMetadata = (path, lang, { title, description } = SEO[lang][path]) => {
  const url = slash(localPath(lang, path));
  const learn = path.startsWith('/learn');
  const image = learn
    ? { url: lang === 'nl' ? '/img/og-learn-nl.png' : '/img/og-learn.png', width: 1200, height: 630, alt: '127 Learn' }
    : { url: lang === 'nl' ? '/img/og-nl.png' : '/img/og.png', width: 1200, height: 630, alt: SEO[lang]['/'].title };
  return {
    title,
    description,
    alternates: { canonical: url, languages: languagesOf(path) },
    openGraph: { title, description, url, type: 'website', siteName: learn ? '127 Learn' : '127', locale: lang === 'nl' ? 'nl_BE' : 'en_GB', images: [image] },
    ...(learn && { icons: { icon: [{ url: '/img/127-learn-icon.svg', type: 'image/svg+xml' }], apple: '/apple-touch-icon.png' } }),
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
};

export const toolMetadata = (tool, lang) => pageMetadata(`/tools/${tool.id}`, lang, {
  title: `${(lang === 'nl' ? NL : EN)[tool.id].title} | 127`,
  description: `${toolText(tool, lang).description} ${lang === 'nl' ? 'Gratis en zonder account.' : 'Free, without signing up.'}`,
});

export const websiteLd = (lang) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: '127',
  url: ORIGIN + slash(localPath(lang, '/')),
  inLanguage: lang,
  description: SEO[lang]['/'].description,
  publisher: { '@type': 'Organization', name: 'Koodh', url: 'https://koodh.com' },
});

export const toolListLd = (lang) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: SEO[lang]['/tools'].title,
  numberOfItems: TOOLS.length,
  itemListElement: TOOLS.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: toolText(t, lang).name, url: ORIGIN + toolPath(t, lang) })),
});

const APP_CATEGORY = {
  Everyday: 'UtilitiesApplication', Fun: 'GameApplication', 'Money & Business': 'BusinessApplication', Testers: 'UtilitiesApplication',
  Files: 'UtilitiesApplication', Media: 'MultimediaApplication', Text: 'UtilitiesApplication', Design: 'DesignApplication',
};

export const toolLd = (tool, lang) => {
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

export const lessonMetadata = (lesson, lang) => pageMetadata(`/learn/${lesson.id}`, lang, {
  title: `${lessonText(lesson, lang).name} | 127 Learn`,
  description: `${lessonText(lesson, lang).description} ${lang === 'nl' ? 'Stap voor stap uitgelegd.' : 'Explained step by step.'}`,
});

export const lessonListLd = (lang) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: SEO[lang]['/learn'].title,
  numberOfItems: LESSONS.length,
  itemListElement: LESSONS.map((l, i) => ({ '@type': 'ListItem', position: i + 1, name: lessonText(l, lang).name, url: ORIGIN + slash(lessonHref(l, lang)) })),
});

export const lessonLd = (lesson, lang) => {
  const { name, description } = lessonText(lesson, lang);
  const url = ORIGIN + slash(lessonHref(lesson, lang));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: name,
        description,
        about: groupName(lesson.group, lang),
        inLanguage: lang,
        dateModified: lesson.checked,
        author: { '@type': 'Organization', name: 'Koodh', url: 'https://koodh.com' },
        publisher: { '@type': 'Organization', name: 'Koodh', url: 'https://koodh.com' },
        url,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '127', item: ORIGIN + slash(localPath(lang, '/')) },
          { '@type': 'ListItem', position: 2, name: '127 Learn', item: ORIGIN + slash(localPath(lang, '/learn')) },
          { '@type': 'ListItem', position: 3, name, item: url },
        ],
      },
    ],
  };
};
