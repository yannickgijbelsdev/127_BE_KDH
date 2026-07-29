# 127 | Yannick Tools — PRD

## Product
Fast, privacy-first developer tools that run entirely client-side (nothing leaves the browser).
Solid dark UI (#0b0f19), glass cards, pill buttons, English-only. A product of Koodh (koodh.com).
Stack: React (CRA) frontend + FastAPI + MongoDB. Admin area under /localhost.

## Core requirements
- Homepage with tool search, quick tool chips, "Open Developer Toolbox" and "Suggest Tool" buttons, Koodh footer.
- Developer Toolbox: 31 client-side tools across 8 categories (JSON, Security & Encoding, Text, Formatter, Developer, Web, Design, Network).
- Standalone testers: Dead Pixel (/dpd), Printer (/printer), Webcam & Audio (/wea), Password Generator (/password).
- Per-route SEO/GEO: dynamic document.title, meta description, OG/Twitter tags, canonical, and JSON-LD.

## Implemented (2026-06)
- Recovered post-rollback Developer Toolbox: 31 tools in src/tools/categories/*, registry.js, ToolboxHome.jsx, ToolPage.jsx, ui.jsx.
- Wired routing in App.js: `/tools` -> ToolboxHome, `/tools/:toolId` -> ToolPage.
- Homepage: added `open-toolbox-button` (-> /tools) styled like Suggest Tool; added Koodh footer (`/koodh-logo.png`, link to koodh.com).
- Fixed js-yaml import (default -> `import * as yaml`).
- Recreated RouteSeo.jsx (per-route title/meta/OG/canonical + JSON-LD script#route-jsonld; ItemList for /tools, SoftwareApplication for tool pages, WebSite for home).
- index.html theme-color set to #0b0f19.
- Verified via testing_agent iteration_7: 100% (22 offline tools functional, routing, SEO, footer, 404 fallback). DNS/WHOIS lookups render but are network-restricted in test env.
- Fully local assets: all 127 logos -> /logo127.png, Autosoft -> /autosoft-logo.png, Koodh -> /koodh-logo.png. Tester backgrounds now use local /videos/vN.jpg posters via utils/localBackground.js (Pexels API removed from frontend). Removed dead Pexels video fetch from LandingPage.
- Fixed "Open Developer Toolbox" button spacing: Link made `block w-full` so space-y-4 gap applies equally.

## Backlog / notes
- registry.js: CATEGORIES could be derived from unique tool categories to avoid drift.
- JsonTools CSV parser uses naive split(',') — breaks on quoted commas.
- Backend /api/pexels/* endpoints still exist but are no longer used by the frontend.

## Credentials
Admin: admin@127.be / Admin123! (see /app/memory/test_credentials.md)
