import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { TOOLS, getTool } from '../tools/registry';

const SITE = '127 | Yannick Tools';
const ORIGIN = 'https://127.be';

const STATIC_SEO = {
  '/': {
    title: '127 | Fast, privacy-first developer tools',
    description:
      'A free toolbox of fast, privacy-first developer utilities that run entirely in your browser. Screen, printer and webcam testers, a password generator and 31+ developer tools.',
  },
  '/tools': {
    title: 'Developer Toolbox | 127',
    description:
      '31+ fast, privacy-first developer utilities that run entirely in your browser: JSON/YAML, JWT, hashing, formatters, regex, network and design tools. Nothing you type ever leaves your device.',
  },
  '/dpd': {
    title: 'Dead Pixel Detector | 127',
    description: 'Test your screen for dead or stuck pixels with fullscreen color patterns, right in your browser.',
  },
  '/printer': {
    title: 'Printer Tester | 127',
    description: 'Test your printer with color, alignment and nozzle patterns before you print important documents.',
  },
  '/wea': {
    title: 'Webcam & Audio Tester | 127',
    description: 'Quickly test your webcam and microphone in your browser. No downloads, nothing leaves your device.',
  },
  '/password': {
    title: 'Password Generator | 127',
    description: 'Generate strong, random passwords instantly. Fully client-side — your passwords never leave your browser.',
  },
  '/privacy': {
    title: 'Privacy Policy | 127',
    description: 'How 127 handles your privacy: all tools run locally in your browser and your files never leave your device.',
  },
  '/terms': {
    title: 'Terms & Conditions | 127',
    description: 'The terms and conditions for using 127, a product of Koodh.',
  },
};

const setMeta = (attr, key, content) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const setCanonical = (href) => {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

const setJsonLd = (data) => {
  let el = document.getElementById('route-jsonld');
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'route-jsonld';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
};

const RouteSeo = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    let meta = STATIC_SEO[pathname];
    let jsonLd;

    if (!meta && pathname.startsWith('/tools/')) {
      const tool = getTool(pathname.replace('/tools/', ''));
      if (tool) {
        meta = { title: `${tool.name} | 127`, description: tool.description };
        jsonLd = {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: tool.name,
          description: tool.description,
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Any (web browser)',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
          url: `${ORIGIN}${pathname}`,
        };
      }
    }

    if (!meta) meta = STATIC_SEO['/'];

    document.title = meta.title;
    setMeta('name', 'description', meta.description);
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:url', `${ORIGIN}${pathname}`);
    setMeta('property', 'og:site_name', SITE);
    setMeta('name', 'twitter:card', 'summary');
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
    setCanonical(`${ORIGIN}${pathname}`);

    if (!jsonLd) {
      if (pathname === '/tools') {
        jsonLd = {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Developer Toolbox',
          numberOfItems: TOOLS.length,
          itemListElement: TOOLS.map((t, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: t.name,
            url: `${ORIGIN}/tools/${t.id}`,
          })),
        };
      } else {
        jsonLd = {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE,
          url: ORIGIN,
          description: STATIC_SEO['/'].description,
          potentialAction: {
            '@type': 'SearchAction',
            target: `${ORIGIN}/tools?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        };
      }
    }
    setJsonLd(jsonLd);
  }, [pathname]);

  return null;
};

export default RouteSeo;
