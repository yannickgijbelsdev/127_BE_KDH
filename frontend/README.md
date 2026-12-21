# 127.be frontend

Next.js (App Router), exported to plain files. Koodh VDC runs `yarn build`, serves `build/` with nginx and forwards `/api/` to the FastAPI backend.

```bash
yarn install
yarn dev                                                  # http://localhost:3000
REACT_APP_BACKEND_URL=http://localhost:8001 yarn dev      # with a local backend
yarn build                                                # writes build/
```

| What | File |
| --- | --- |
| Tool names, descriptions, categories, in English and Dutch | `src/tools/registry.js` |
| Titles, steps and questions under a tool | `src/tools/guides/en.js`, `src/tools/guides/nl.js` |
| The tools themselves | `src/tools/categories/`, linked in `src/tools/toolComponents.jsx` |
| Words many tools share, in Dutch | `src/tools/labels.js` |
| Calculations and checks of the tools, with tests (`yarn test`) | `src/tools/logic/` |
| Homepage, header, footer | `src/site/` |
| Titles, descriptions, structured data | `src/lib/seo.js` |
| Privacy and terms | `src/legal/Dutch.jsx`, `src/legal/English.jsx` |

A new tool needs a line in `registry.js` and one in `toolComponents.jsx`. Its page and sitemap entry follow from that.

## Languages

The site is Dutch; the same pages in English stand under `/en/`. Every tool needs both languages: `nl` in `registry.js` and a text in both guides (`yarn test` checks this). In a component, `const t = useT()` gives `t('English', 'Nederlands')`. The title of the homepage is English in both languages, on purpose.

## 127 Autosoft

`/autosoft` and its login are only built when the site is not 127.be: pages named `*.autosoft.jsx` are left out when `REACT_APP_BACKEND_URL` is `https://127.be`. The backend leaves out the matching API routes when `FRONTEND_URL` is `https://127.be`.

After a deploy of 127.be the backend (`backend/indexnow.py`) tells Bing and the other IndexNow search engines when the list of pages in the sitemap changed. The `.txt` file in `public/` with the same name as its key belongs to that. Google reads the sitemap itself.
