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
| Tool names, descriptions, categories | `src/tools/registry.js` |
| The tools themselves | `src/tools/categories/`, linked in `src/tools/toolComponents.jsx` |
| Homepage, header, footer | `src/site/` |
| Titles, descriptions, structured data | `src/lib/seo.js` |
| Privacy and terms | `src/legal/LegalPages.jsx` |

A new tool needs a line in `registry.js` and one in `toolComponents.jsx`. Its page and sitemap entry follow from that.

## 127 Autosoft

`/autosoft` and its login are only built when the site is not 127.be: pages named `*.autosoft.jsx` are left out when `REACT_APP_BACKEND_URL` is `https://127.be`. The backend leaves out the matching API routes when `FRONTEND_URL` is `https://127.be`.
