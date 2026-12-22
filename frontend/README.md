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
| 127 Learn: names, groups and sources of the tutorials | `src/learn/registry.js` |
| 127 Learn: the steps | `src/learn/nl.js`, `src/learn/en.js` |
| Homepage, header, footer | `src/site/` |
| Titles, descriptions, structured data | `src/lib/seo.js` |
| Wishlists: the tool, and its talks with `backend/wishlists.py` | `src/tools/categories/Wishlist.jsx`, `src/lib/wishlists.js` |
| Accounts: signing in, saved tools and results, badges, photo | `src/account/` |
| Privacy and terms | `src/legal/Dutch.jsx`, `src/legal/English.jsx` |

A new tool needs a line in `registry.js` and one in `toolComponents.jsx`. Its page and sitemap entry follow from that.

## Languages

The site is Dutch; the same pages in English stand under `/en/`. Every tool needs both languages: `nl` in `registry.js` and a text in both guides (`yarn test` checks this). In a component, `const t = useT()` gives `t('English', 'Nederlands')`. The title of the homepage is English in both languages, on purpose.

## 127 Learn

`/learn` is a site of its own next to the tools: its own logo (`Logo` with `learn`), header, footer and start page, all in `src/learn/`. Links to it go through `learnHref` and `lessonHref`, so it can move to its own address later.

It holds tutorials. A new one needs an entry in `src/learn/registry.js` and its text in both `nl.js` and `en.js`, with the same number of steps (`yarn test` checks this). The page, the sitemap entry, the search and the links from the tools in `tools` follow from that. Write steps from the official help page of the maker, put that page in `sources` and the day you checked it in `checked`; both are shown on the page.

## Accounts

Visitors can make an account on 127.be to keep tools and results. Two-step verification is part of every account. The server side is `backend/accounts.py`; it is separate from the login of 127 Autosoft and has no admin. On ascit.koodh.com the same accounts work: `backend/shared_accounts.py` passes the questions on to 127.be. We send no e-mail: a forgotten password needs a backup code and the authenticator app. The app is linked, and the backup codes are shown, the first time someone signs in.

Badges are earned while signed in, by using, sharing and saving tools. The goals and the counting are in `backend/badges.py`, the names and looks in `src/account/Badges.jsx`. The number of badges gives the level shown with the photo (`LEVELS` in `backend/badges.py`, names in `src/account/Level.jsx`). `src/account/Emblem.jsx` draws the medals and shields: a new kind of badge needs an icon and colour there. A new tool counts by itself; end the `testid` of a button that copies a link to share with `-link`.

There is no button to save a result: `src/account/SavePopup.jsx` offers it once the result is there. A tool with a clear end, such as a test, says so with `useFinished(result)` from `src/account/finished.js`; an unfinished or failed run is then never offered. Every other tool counts as done when somebody copies or downloads the answer, or changes nothing for a few seconds. Saving itself works for every tool without extra code: `src/account/snapshot.js` reads the fields and the answer from the open tool, and fills the fields in again later. Give fields a `testid`, so they are found again. Tools that handle files or secrets are left out in `canSave`.

## 127 Autosoft

ascit.koodh.com is the same site as 127.be. `/autosoft` and its login are switched off on both: pages named `*.autosoft.jsx` are only built without `REACT_APP_BACKEND_URL` or with localhost, and the backend leaves out the matching API routes. The code and the stored data are kept.

After a deploy of 127.be the backend (`backend/indexnow.py`) tells Bing and the other IndexNow search engines when the list of pages in the sitemap changed. The `.txt` file in `public/` with the same name as its key belongs to that. Google reads the sitemap itself.
