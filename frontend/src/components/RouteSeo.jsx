import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { TOOLS, getTool } from '../tools/registry';

const SITE = '127';
const ORIGIN = 'https://127.be';
const N = TOOLS.length;

const STATIC_SEO = {
  '/': {
    title: '127 | Every tool you need. On one page.',
    description:
      `Every tool you need. On one page. ${N} free online tools that run in your browser: converters, PDF and image tools, password generator, screen, printer and webcam testers. Made by Koodh.`,
  },
  '/tools': {
    title: `All ${N} tools | 127`,
    description:
      `All ${N} free tools of 127 on one page: JSON/YAML, JWT, hashing, formatters, regex, PDF, image, network and design tools. Most run entirely in your browser.`,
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
    description: 'Generate strong, random passwords instantly. Fully client-side, your passwords never leave your browser.',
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
