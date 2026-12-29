# LabMart — Hyderabad diagnostic test comparison

LabMart helps users discover diagnostic centres from an approved directory of nine providers and compare diagnostic tests. No live Places API, Google API key, or Supabase project is needed.

## Quick start (Windows, macOS, Linux)

Install Node.js **24 LTS**. Extract the project, then open a terminal in the directory containing `package.json`:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. SQLite creates and seeds `database/labmart.sqlite` automatically on the first catalog request. No `.env` or separate database server is necessary. To check the database, open http://localhost:3000/api/status. Expected: 9 centres, 298 branches, 175 tests, 295 located branches.

```sh
npm test
npm run lint
npm run build
npm start
```

On restricted systems where the local network interface cannot be read, run `npm run dev -- -H 127.0.0.1` or `npm start -- -H 127.0.0.1`.

## Location and comparison

1. Select a test by name or category.
2. Enter a Hyderabad locality (e.g. Safilguda) or six-digit PIN (e.g. 500047), or use browser GPS (HTTPS or localhost and permission required).
3. Locality/PIN matches are shown first; if none offer the relevant service category, the closest located matching branch is shown. GPS first searches within 2 km.
4. Results use Haversine straight-line distance from the device or locality reference point, not road travel distance. A provider's general service listing does not confirm availability at every branch.
5. View a provider's directory of branches, addresses and PINs where known. Prices are published online examples, not confirmed branch quotes unless specifically marked. Contact the provider to confirm actual service and price.

The scrollable provider-name banner lists all nine supported diagnostic brands. Coordinates are used internally for matching and may label map locations, but numeric latitude/longitude is not displayed.

## Data and remaining verification

The approved 298-branch master list (from the supplied list after previously approved removals) is stored in `data/master-branches.json`. The original supplied list is retained separately for reference. The database includes 61 provider-listed branch coordinates and 234 approximate locality coordinates; 3 branches do not have coordinates and cannot be ranked by distance. They remain in the directory. 174 addresses and 146 branch PINs are recorded. Not every address, opening time, rating, availability or price could be verified. Unknown values are left empty, not fabricated. See DATA_SOURCES.md and `data/verification-report.json`.

The 16 categories, 175 distinct tests and 36 package definitions remain. Twelve published price records were included, with their source and scope. The old synthetic price records are not used. Booking and prescription scanning are implemented in v3 (see below); provider approval is required before an appointment can be confirmed.

## Database choices

- **SQLite (default)**: free, offline, persistent on your filesystem, no cloud account or idle suspension. Keep the project on your computer or a Node server with persistent storage; a stopped host is not publicly reachable. Back up the SQLite file securely if you create user accounts. It is ignored by Git.
- **Cloudflare D1 (optional public deployment)**: free allocation with quotas; no Supabase idle-pause dependency. It is not provisioned automatically in your account. The app includes server-side D1 REST integration. A remote D1 account and compatible Node.js hosting must be set up before public deployment. This is a small directory/demo architecture with cached catalog calls; REST is subject to Cloudflare rate limits.

### Set up remote D1

1. Create/sign in to your Cloudflare account.
2. In the project terminal:

```sh
npx wrangler@latest login
npx wrangler@latest d1 create labmart
npx wrangler@latest d1 execute labmart --remote --file=database/schema.sql
npx wrangler@latest d1 execute labmart --remote --file=database/seed.sql
```

3. In Cloudflare, copy the account ID, database ID, and create a private API token limited to D1 access within your account.
4. Create `.env.local` next to package.json (copy `.env.example`). Set `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_D1_DATABASE_ID`, and `CLOUDFLARE_API_TOKEN`. Do not prefix credentials with NEXT_PUBLIC_ or commit them.
5. Restart the app, visit /api/status and check for database "d1". For a public Node-compatible host, configure the same variables in its secret/environment settings, select Node 24, use the npm build and start commands. Do not use file-based SQLite on ephemeral serverless storage. Cloudflare D1 free-tier limits and the host's own limits still apply.

Official references:
- https://developers.cloudflare.com/d1/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/d1/platform/limits/

## Accounts

New local or D1 accounts must be registered again as the old database is gone. Sign-up and login are implemented with email/password, server-side scrypt password hashes, HTTP-only sessions and rate limits. Email ownership verification/password reset and external OAuth are not implemented after removal of Supabase Auth. Do not treat this demo as production medical-account infrastructure. Do not upload real personal medical information to an unreviewed system.

For local admin access, register an account, then run:

```sh
node scripts/promote-admin.mjs your-email@example.com
```

Log in again. This explicit local-only command requires access to the server's database. For remote D1, edit the role for your registered email through the private D1 dashboard; never ship a hard-coded administrator password. Booking history and partner management are implemented in v3.

## Source and GitHub

The SQL seed is included, so starting from a new database does not need external web requests. `npm run db:sql` regenerates SQL from the source files; `npm run db:seed` inserts missing rows without overwriting existing records. To change existing records, use a reviewed SQL migration. Do not delete a database containing accounts or other user data.

Create a new empty GitHub repository called `LabMart`, then from this folder:

```sh
git init
git add .
git commit -m "Complete LabMart diagnostic comparison"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/LabMart.git
git push -u origin main
```

Replace YOUR_USERNAME with your GitHub username. Check git status before the commit; .env.local, database files, node_modules and build output should be excluded. GitHub source publication alone does not deploy a running Next.js app. No repository, remote hosting or database account has been created by this ZIP.

## LabMart v3 — comparison, scan, booking and partner workflows

### Patient workflows
- **Compare:** add up to 12 tests. Locality matches stay first, otherwise show the nearest complete candidate. Expand to consider other mapped branches. Only full service-type matches can be requested for the full test list. Partial matches are labeled, not presented as complete.
- Select up to 3 branches for a side-by-side matrix. Sort by distance, known total price, known rating, partner-reported turnaround, or best value (35% distance, 30% price, 15% rating, 20% confirmed availability). Unknowns are not treated as low prices or high ratings. Price/availability can be missing or only chain-level evidence. No live rate feed is claimed.
- **Scan:** JPG, PNG, WebP and PDF (8 MB and five PDF pages max); use phone camera or file picker. Browser-side Tesseract and PDF.js process images/text locally; NLP synonym and fuzzy matching suggests names for explicit user review. Test list can be edited. Only tested catalog IDs pass into compare. Generated same-origin OCR assets are prepared automatically by npm scripts from the installed packages. Optional image-only Gemini handwriting assistance requires a server key, user login and explicit upload consent. Redact identifiers before invoking it. The cloud API is not tested without a key.
- **Book Now:** creates an appointment request with preferred date/time (IST); not a live calendar or confirmed appointment. User must sign in and consent to share test names and phone with authorized branch partners/admin. No payment or upload of prescription files is made. Partner confirmation is in-app; no external provider email/SMS is sent. For unassigned branches, requests remain pending and are visible to the patient/admin. Patient can cancel pending/confirmed requests; partner can confirm, decline or complete.
- The mobile UI includes a fixed 5-tab app navigation, compact action cards, horizontal sorting controls, a swipeable comparison matrix, a bottom comparison sheet, camera capture, and mobile appointment/profile screens. HTTPS/mobile-supported installation is available via a web app manifest, icons and offline notice; no patient pages or API responses are stored by the service worker. This is a mobile web/PWA, not a native APK or App Store app.

### Partner and admin
1. Register a normal LabMart account at /register, sign in and visit /partner.
2. Apply for the specific existing branch using genuine business contact and authorization details. Do not approve someone without independently verifying their representation.
3. Register a separate administrator account; locally run `node scripts/promote-admin.mjs your-admin-email@example.com` and log back in.
4. In /admin, inspect and approve/reject an application. Approval is scoped to its specific branch; additional branches require separate approval. Admin can revoke access.
5. The approved partner can publish exact branch test availability, price (or unknown), report hours (or unknown), contact and opening hours; manage only that branch's appointment requests. Updates reach the comparison catalog within about 30 seconds. Existing chain-level entries stay clearly labeled.
6. Test through two separate browser profiles/accounts. No partner is pre-approved and no appointment is automatically confirmed. This is a prototype; before public collection of medical information, implement email ownership verification, password recovery, a privacy policy, retention/deletion workflow, abuse monitoring and independent security/privacy review. Do not upload real prescriptions or collect real patient contacts in an unreviewed demo.

### Database migration
- Fresh SQLite: `npm ci` then `npm run dev`. Existing v2 SQLite installations: back up your database and copy it into `database/labmart.sqlite` before first v3 run if you need existing local accounts; additive tables are created automatically. Never commit a database containing account data.
- Fresh D1: execute `database/schema.sql` and `database/seed.sql` as in the earlier setup. For an **existing v2 remote D1 database**, after backup only run:
  `npx wrangler@latest d1 execute labmart --remote --file=database/migration-v3.sql`
  This adds three tables and indices; prior user/catalog data stays intact. D1 remote integration is not verified against a real account.
- The optional `GEMINI_API_KEY` never needs to be set for browser OCR. Use `GEMINI_MODEL` if an available model differs from the configured default. Do not publish credentials.

### Verification
```sh
npm test
npm run lint
npm run build
npm run test:api
```
`test:api` starts a temporary local server and database, tests sign-in, booking consent, CSRF, price integrity, scoped partner roles, approval/revocation, confirmation/cancellation and public route responses. It never uses production database credentials. The seeded directory still has incomplete exact branch addresses, prices, ratings and timings, as documented in DATA_SOURCES.md.

## v3.1 — navigation performance update

- Development now uses Turbopack (`npm run dev`); `npm run dev:webpack` remains a compatibility fallback. Production builds retain Webpack to preserve the existing OCR/PDF worker build path.
- For the most representative user-speed test, run `npm run build` once and then `npm start`. First-time development compilation and production build duration are not live navigation times.
- Primary navigation links prefetch routes in production. A lightweight animated microscope loading screen uses the route loading boundary and directory-dependent client-page states; it disappears as soon as loading finishes. Reduced-motion settings are respected.
- Public catalog reads coalesce concurrent requests. The client reuses a successful snapshot for 60 seconds (measured from completion); server JSON is reused for 30 seconds. Successful branch price/contact updates invalidate the server snapshot within the current runtime and the editing browser clears its client cache. Other browsers/instances can see a briefly cached price; booking validation still checks the database directly.
- Search memoizes filtering and nearby results, indexes prices/offers by test, avoids doing unused test-ranking work on the Centers tab, and limits staggered list animations.
- Independent reads on partner/admin screens overlap; no account or appointment data is publicly cached. Map and OCR code remain lazy-loaded.
- No data or schema changes relative to v3.0. Back up and transfer your existing local SQLite file or existing D1 configuration when upgrading; do not reseed an existing database just for this update.
- Actual speed depends on device, cold compilation, location data and remote database/network latency. The loading indicator is useful even on a slow or failed connection; requests have bounded timeouts and errors are surfaced instead of spinning forever.

### Validation of this release

- TypeScript check, 13 unit tests and the production API smoke test passed using an isolated seeded SQLite database, including immediate catalog invalidation after a partner offer update.
- Local production HTTP responses for Home, Explore, Compare, Scan, Centers and ECG detail were approximately 0.008–0.138 seconds in one run. The first catalog response was approximately 0.101 seconds and the repeated response 0.020 seconds (compressed HTTP response; no browser rendering included). Development route responses were approximately 0.9–1.9 seconds for the selected navigation destinations, while the initial home request took 5.3 seconds. These are environment-specific observations, not end-user speed guarantees.
- Browser-level visual/interactive timing could not be verified in this test environment because the local Chromium binary was unavailable. Remote D1, actual OCR/PDF upload, maps and GPS were not exercised live in this release validation. The existing OCR, location and pricing logic tests passed.

### v3.2: Branch details, price references and contacts

Search and comparison results distinguish branch quotes from previously published reference rates. "View Center Details" preserves the selected branch and test in the URL; the branch's address/contact, selected test, other tests, and other branches appear in that order. Other tests and branches are searchable. See DATA_SOURCES.md for source scope and limitations. No database migration or reseed is needed; preserve your existing database and configuration when upgrading.

### v3.3: Mobile-first interface and performance

- Redesigned Home, Explore, diagnostic provider/category/package, test/branch details, comparison, appointments, account and authentication flows. Mobile bottom tabs, clear active states, larger controls, safe-area spacing, compact local search, a phone-specific comparison layout and responsive price/contact cards.
- Home is immediately browsable from a small public test/category/package/provider index generated from the unchanged seed. It includes no cached private data or price quotes. Live directory data is fetched once, shared across routes and revalidated with a bounded lifetime. If the test catalog is deliberately changed, update `data/home-index.json` from the revised seed so homepage search matches the new inventory.
- Compact API format at `/api/catalog?compact=1` removes duplicated nested data, while the original public API stays backward-compatible. The client reconstructs the nested relationships locally. Partner updates invalidate the catalog as before.
- Search renders 12 results initially, updates filtering with a deferred query, and groups prices/offers before scoring. No animated entry delays or inactive favorite buttons. Large center and test lists remain searchable and paginated.
- Maps are opened only on request; no map tiles are fetched merely by viewing a test. OCR assets remain lazy. A branded microscope indicator appears only while actually waiting.
- Use `npm run build` then `npm start` for the real production experience. Development cold compilation cannot be eliminated by frontend redesign.
- Existing SQLite or D1 data, account/booking schema, branch records, and price reference files are unchanged. No new migration is required.
- See **QA_V3.3.md** for measured asset sizes, server response times, automated tests, and limitations. Browser-level testing is provided via the optional `npm run test:mobile` script.

### v3.4: Original LabMart design restored

- Restores the v3.1 full-width blue/indigo hero, search and prescription actions, scrolling supported-center names, category grid, center cards and grouped package browser. The visible LabMart wordmark is blue **Lab** and gold-yellow **Mart**.
- Keeps v3.3's compact public catalog, instant test index, branch-specific price provenance/contact, booking/partner workflows, mobile comparison and pagination. UI-only homepage metadata (category icons and package inclusion IDs) comes from the existing seed via `node scripts/generate-home-details.mjs`. No new provider or price claims.
- No schema, seed or database migration is required when upgrading from v3.3. Back up and retain your existing database and private configuration. See **QA_V3.4.md** for checks on this release; **QA_V3.3.md** documents previous-version results only.
