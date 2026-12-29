# LabMart v3.3 validation

## What passed

- TypeScript type checking (npm run lint).
- 23 unit tests, including public cache coalescing/invalidation, compact-format reconstruction, unchanged catalog identity, location match, quote/reference priority, unknown pricing, contact and branch-context preservation, comparison rankings, and OCR text matching.
- Optimized Next.js production build.
- API smoke test against an isolated seeded SQLite DB: registration/login, authorized partner application approval/revocation, branch-scoped permissions, actual pricing, CSRF, patient request, duplicate detection, confirmation and cancellation; compact catalog response retains the expected test and branch counts. Seventeen routes exercised three times (51 successful HTTP checks). No real appointment or production account is used.

## Measured improvements (local production builds)

| Metric | v3.2 | v3.3 | Reduction |
|---|---:|---:|---:|
| Home initial HTML bytes | 125,816 | 46,638 | 62.9% |
| Home initial JS, gzip bytes | 254,240 | 193,186 | 24.0% |
| Explore initial JS, gzip bytes | 252,544 | 203,209 | 19.5% |
| Compare initial JS, gzip bytes | 250,541 | 199,596 | 20.3% |
| Catalog JSON bytes (uncompressed) | 623,004 | 450,095 | 27.8% |
| Catalog gzipped bytes | 59,471 | 52,833 | 11.2% |

Asset sizes are measured from the referenced generated scripts in local production HTML and gzip-compressed individually. The static test index replaces a more complex home experience; it does not contain patient or appointment data. Scan initial JS slightly increased (192,601 → 196,713 gzip bytes) because it can offer manual catalog test selection without waiting for a directory request; OCR libraries load only when needed.

HTTP benchmark (one isolated build/server per version, seeded SQLite, five requests per route, median of four warm requests):

| Route | v3.2 first / warm median | v3.3 first / warm median |
|---|---:|---:|
| Home | 34 / 9 ms | 31 / 6 ms |
| Explore CBC | 32 / 6 ms | 10 / 5 ms |
| CBC details | 140 / 22 ms | 93 / 14 ms |
| Selected Medchal center details | 24 / 21 ms | 21 / 21 ms |
| Compare | 18 / 4 ms | 6 / 5 ms |
| Booking | 10 / 4 ms | 7 / 4 ms |
| Scanner | 9 / 4 ms | 6 / 3 ms |
| Appointments | 7 / 3 ms | 8 / 4 ms |
| Catalog request (first / median of 10 warm) | 144 / 40 ms | 45 / 19 ms |

These are local **server/transfer** measurements, not actual mobile page-ready or Core Web Vitals results, and individual results vary. The final asset sizes were rechecked after the additional mobile comparison layout. Remote D1/network conditions, cold dev compilation and browser CPU performance were not represented.

## Mobile browser regression (included, NOT completed here)

A cloud browser could not reach the isolated local server, and the local Playwright Chromium executable was missing. Therefore no claim is made that mobile visual or interactive tests passed. The responsive CSS and components were reviewed and the production/logic/API tests passed.

Run after building, on the same computer as LabMart:
```cmd
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run test:mobile
```

The included script runs the following at 320, 375, 390, 430, 768, and 1440 pixel widths: homepage, test search, manual PIN location, Medchal price/branch context, booking sign-in, Explore, comparison, Scan, appointments, Profile, Login and Register. It checks viewport overflow, visible content bounds, bottom-tab tap target sizes and page errors, using an independent temporary database. Optionally set LABMART_QA_SCREENSHOTS to an existing output folder for screenshots. Test actual iOS Safari/Android Chrome and device/network speeds before launching; GPS, live maps, real PDF/OCR and configured remote Cloudflare D1 still require device/integration testing.

## Upgrade safety

The v3.2 schema, seed, directory locations, verified price list and price reference list remain byte-for-byte unchanged. Copy your existing SQLite database or D1 configuration after backing it up. No new migration or reseed is necessary.
