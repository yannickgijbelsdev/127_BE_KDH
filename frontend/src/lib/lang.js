// Which language a page is in follows from its address: everything under /en/ is English, the rest is Dutch.
export const langOf = (path) => (path === '/en' || (path || '').startsWith('/en/') ? 'en' : 'nl');

/** The address of a page in a language: localPath('en', '/tools') is '/en/tools'. */
export const localPath = (lang, path) => (lang === 'en' ? `/en${path === '/' ? '' : path}` : path);

/** The Dutch address of a page, which is the one without a language in it. */
export const basePath = (path) => path.replace(/^\/en(?=\/|$)/, '') || '/';
