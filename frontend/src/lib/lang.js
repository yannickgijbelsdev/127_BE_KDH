// Which language a page is in follows from its address: everything under /nl/ is Dutch.
export const langOf = (path) => (path === '/nl' || (path || '').startsWith('/nl/') ? 'nl' : 'en');

/** The address of a page in a language: localPath('nl', '/tools') is '/nl/tools'. */
export const localPath = (lang, path) => (lang === 'nl' ? `/nl${path === '/' ? '' : path}` : path);
