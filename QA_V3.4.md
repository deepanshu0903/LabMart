# LabMart v3.4 — design restoration and regression checks

## Scope

- Used the supplied **v3.1** archive as the visual reference and the supplied **v3.3** archive as the implementation base. The original gradient hero, two main search/scan actions, multi-test comparison, scrolling supported-centre names, category tiles, diagnostic-centre cards, package category tabs, inclusion previews and dark footer are restored.
- Visible wordmark: blue Lab (#2563eb), gold-yellow Mart (#d9a000); lighter variants on the dark footer.
- Refined the same design for mobile; kept keyboard-accessible controls, focus handling, reduced-motion support, safe-area navigation, responsive comparison layout and v3.3's on-demand catalog behavior. Search and inclusion previews do not require additional API calls. The static package and category metadata is generated from the existing schema/seed, not fabricated.
- The Explore, test, category, center, package and sign-in headers use the original blue/indigo palette. The v3.3 branch-specific contact, price-source, appointment, partner and admin logic is retained. Category cards navigate to the dedicated category route rather than recreating the original full-screen overlay. Package groups keep the original filter pattern and also provide an all-packages option and search.
- Public-facing footer avoids the old developer-only links, unverified support email and development status.

## Release checks

- npm ci (Node 24.24.0; original locked dependencies, version metadata updated)
- npm run lint — passed
- npm run build — passed (Next.js 16.5.3 optimized production build)
- npm test — 24/24 passed, including a new test comparing restored package inclusions and category icons with the original database seed.
- npm run test:api — passed; isolated SQLite database, no live accounts or appointments. Signup/login, branch-scoped access, partner approval/revocation, pricing, CSRF, appointment request/confirmation/cancellation, catalog and route checks.
- npm run test:mobile — passed all six viewport widths (320, 375, 390, 430, 768 and 1440 px), using local headless Chromium and an isolated seeded SQLite database. Checked both colors of the wordmark, all categories and providers, package filtering/preview/search, home search, PIN lookup, source-labeled branch price/contact, booking sign-in, Explore, comparison dialog, prescription screen, appointments, profile, login/register, horizontal overflow and tab tap targets; no page errors. Local homepage-heading availability was approximately 235–525 ms across the six runs, not a real-device or internet speed claim.
- The compact catalog is still 449,997 JSON characters versus 622,450 uncompressed full-format characters in this smoke test. This is a payload-format comparison, not a page-speed benchmark.

## Upgrade

The existing API routes, database schema and seed, original diagnostic data files, library logic, and location hooks were compared byte-for-byte with v3.3 and are unchanged. No migration, reseed or new hosting service is required for this UI update. Back up your own current SQLite database or preserve your existing D1 configuration; neither private credentials nor live patient databases are bundled.

## Before a public launch

The browser checks use an isolated database and headless Chromium. They do not replace testing on real iOS Safari and Android Chrome, live network conditions, browser GPS permissions, map tile availability, actual prescription images/PDFs, remote Cloudflare D1, or a production security/privacy and operational review. Prices and provider availability are not guaranteed until a partner confirms them. Real-world timings may vary; previous benchmark numbers in QA_V3.3.md are historical and are not claimed for this release.
