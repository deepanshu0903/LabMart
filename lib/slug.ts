// Single source of truth for turning a test name into its URL slug.
// MUST stay byte-for-byte identical to the slug generation in app/api/seed/route.ts
// (`t.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")`),
// because every place that links to /tests/[slug] using the local TESTS array
// (search fallback, offline mode, etc.) must produce the exact slug that's actually
// stored in the database - otherwise the link 404s to "Test Not Found".
export function slugifyTestName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
