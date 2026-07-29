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

## Phase 7 (2026-06) — Copy buttons, remove Screen Refresh Tester, hide build number
- Added copy buttons everywhere: `Output` component now shows a Copy overlay when it has output; custom displays got copy buttons too (DeveloperTools: regex/timestamp/cron; NetworkTools: IP/subnet results; WebTools: MIME, User-Agent, WHOIS). SecurityTools already used the shared CopyBtn (now testid'd).
- CopyBtn hardened: clipboard write wrapped in try/catch with textarea/execCommand fallback (no unhandled rejection in restricted contexts).
- Removed the "Screen Refresh Tester" chip from the homepage (no route existed).
- Removed the visible "Build x.y.z" text from all standalone tester pages (PixelTest, PrinterTest, WebcamAudioTest, PasswordGenerator).
- Verified via testing_agent iteration_12: 100% — copy buttons toggle to "Copied", Screen Refresh Tester gone, no build numbers, tester pages still work.

## Phase 8 (2026-06) — Testers moved into the Developer Toolbox
- Rebuilt Dead Pixel Detector, Printer Tester and Webcam & Audio Tester as toolbox tools (`HardwareTools.jsx`) using the toolbox layout (glass card in ToolPage, 127 logo, Back to toolbox). New category "Testers" (first). Total tools = 42.
- Dead Pixel: fullscreen colour overlay with click/arrow cycling + Esc/Exit. Printer: SVG test patterns (colour bars, CMYK, grayscale, alignment, text) + print-to-new-window. Webcam: getUserMedia preview + live mic level meter, with graceful permission-error handling.
- Old routes /dpd, /printer, /wea, /password now <Navigate> into /tools/<id>; homepage chips repointed to /tools/<id>. Removed unused standalone imports from App.js (old PixelTest/PrinterTest/WebcamAudioTest/PasswordGenerator component files remain but unrouted).
- Verified via testing_agent iteration_13: 100% — Testers category + 3 cards, toolbox layout, fullscreen/print/webcam flows, redirects, chip links.

## Credentials
Admin: admin@127.be / Admin123! (see /app/memory/test_credentials.md)

## Phase 2 (2026-06) — Consent, favorites, policies & file tools
- **Cookie consent** (`utils/consent.js`, `components/CookieBanner.jsx`): bottom banner, Accept/Decline. Decline stores nothing and wipes favorites cookie + IndexedDB. Decision kept in `cookie_consent` cookie.
- **Favorites** (`utils/favorites.js`): starred tools in `fav_tools` cookie (only when consent accepted). ToolboxHome shows a Favorites section + per-card star toggle.
- **Local file storage** (`utils/fileStore.js`): processed files kept in IndexedDB (`toolbox_files`) with 24h TTL; purged on app load (`purgeExpired`). "Recent files" panel with download/delete/clear-all in every file tool.
- **Policy pages** (`pages/LegalPages.jsx`, routes /privacy, /terms): English Privacy Policy + Terms (entity "Koodh", contact info@koodh.com — editable). Linked from homepage + toolbox footers + cookie banner.
- **New tools (8)** — category FILES: Image Converter, Image Compressor (Canvas), PDF Merge, PDF Compressor (pdf-lib). Category MEDIA: Audio Converter, Audio Compressor, Video Converter, Video Compressor (self-hosted ffmpeg.wasm at /public/ffmpeg, single-thread, no COOP/COEP). Shared UI: `tools/fileui.jsx` (FileToolShell drag&drop + progress + results + RecentFiles).
- Deps added: pdf-lib, @ffmpeg/ffmpeg@0.12.15, @ffmpeg/util@0.12.2, @ffmpeg/core@0.12.10 (installed with --ignore-engines). ffmpeg-core.js/.wasm copied to /public/ffmpeg (core includes libx264/x265/vpx/mp3lame/aac/vorbis/opus/webp).
- Verified via testing_agent iteration_8: 100%. Consent, favorites gating, policies, footers, Image/PDF/Audio tools functional (WAV→MP3 through ffmpeg.wasm confirmed loading from same origin), Recent files persistence + clear. Video UI renders; transcode not e2e-tested but codecs confirmed present.
- Total tools now: 39.
- Note: pre-existing non-blocking console error `/api/admin/needs-setup` fetch fails in preview.

## Phase 3 (2026-06) — Granular cookie consent
- `utils/consent.js` upgraded to granular categories stored as JSON in `cookie_consent`: `{toolbox, general}`. Helpers: getPreferences, setPreferences, hasToolboxConsent, hasGeneralConsent, hasConsent (=toolbox), isDecided, openCookieSettings (dispatches `opencookiesettings`). Back-compat for old 'accepted'/'declined' values.
- `CookieBanner.jsx`: Accept all / Customize / Decline all. Customize expands a preferences panel with toggles: Strictly necessary (always-on), **Developer Toolbox cookies** (favorites + local file storage), **Regular cookies** (analytics). Save preferences persists per-category. Re-openable via `opencookiesettings`.
- Favorites + IndexedDB file storage gated on the Developer Toolbox category; analytics (`analytics.js` logEvent) gated on the Regular category.
- "Cookie Settings" links added to homepage footer (footer-cookie-settings) and toolbox footer (toolbox-cookie-settings).
- Privacy Policy updated to describe the three categories.
- Verified via testing_agent iteration_9: 100% (8/8) — banner, customize panel, decline/accept, per-category gating (toolbox on/off independent of general), Cookie Settings re-open from both footers, policy pages.

## Phase 4 (2026-06) — Videos, toolbox search, English exit modal
- Replaced homepage floating videos containing people (v4, v16) with people-free tech clips (circuit boards) downloaded locally to /public/videos; pool of 16 now has zero people.
- Added a live search bar to the Developer Toolbox (`ToolboxHome.jsx`, data-testid=toolbox-search) filtering by name/description/category; shows toolbox-search-results / toolbox-no-results and hides categories while searching.
- Translated the exit-intent feedback modal (`ExitFeedback.jsx`) fully to English (headings, labels, placeholders, buttons, alerts).
- Verified via testing_agent iteration_10: 100% — search filtering + navigation, English modal copy, empty-rating alert.

## Phase 5 (2026-06) — Enriched WHOIS
- WHOIS Lookup (`WebTools.jsx`) now parses full RDAP into a structured display: Domain (name, DNSSEC, status), Dates (registered/updated/expires), Registrar (name, IANA ID, abuse email/phone), Name servers list, and Contacts (registrant/admin/tech/billing — shown when published, else "Redacted (GDPR)" / "No contact information published"). Graceful error banner on 404/unsupported TLD.
- Verified via testing_agent iteration_11: 100% (google.com, github.com, invalid domain, DNS regression).

## Phase 6 (2026-06) — Copy tweaks + DNS "ALL"
- Removed the sentence "Nothing you type or upload ever leaves your device." from the Developer Toolbox subtitle.
- DNS Lookup (`WebTools.jsx`) now has an "ALL" type option that queries A/AAAA/MX/TXT/NS/CNAME/SOA/SRV/CAA in parallel and shows all found records grouped by type. Validated: DoH returns answers across types; compiles clean.

## Phase 7 (2026-06) — Hardware Testers polish
- Dead Pixel Detector: fullscreen overlay now rendered via React `createPortal(..., document.body)` so `position:fixed` escapes the transformed glass-card ancestor. Previously the colour only filled the card; now it covers the entire viewport. Attempts real Fullscreen API on launch, gracefully falls back to CSS overlay when blocked (e.g. iframe). Shows GPU renderer/vendor, resolution, DPR, colour depth before the test.
- Printer Tester: removed the black header bar; the 127 logo is now inverted via an SVG feColorMatrix filter (dark on white paper) with dark title text and a thin divider line. Rebuilt the "Full comprehensive" layout with an `add(title, height, draw)` section stacker giving consistent spacing — fixed the overlap between line-resolution labels / text-sharpness / alignment sections.
- Verified via screenshots (frontend-only change): dead-pixel overlay covers full viewport; printer preview clean with no overlaps, logo visible.

## Phase 8 (2026-06) — Homepage: instant tools, full search, pinned code clip
- LandingPage now sources tools from the local `tools/registry` (TOOLS) instead of a 4-item hardcoded list + `/api/tools` fetch. Result: all ~40 toolbox tools are searchable on the homepage and the tool chips render instantly (no backend wait / no delayed appearance).
- Search matches name, description and category; results dropdown capped at 60vh with scroll.
- Removed global "Loading..." blocker in App.js (admin-setup check no longer blocks public routes).
- FloatingVideoTiles: top-right tile (index 1) is pinned to the code-on-screen clip v6.mp4, and v6 is excluded from the random pool to avoid duplicates.
