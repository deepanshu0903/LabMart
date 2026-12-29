/** @type {import('next').NextConfig} */
module.exports = {
  devIndicators: false,
  // No custom Webpack rules: Turbopack is used for local development.
  outputFileTracingIncludes: { '/api/workspace': ['./database/schema.sql','./database/seed.sql'], '/api/read-handwriting': ['./database/schema.sql','./database/seed.sql'], '/api/catalog': ['./database/schema.sql','./database/seed.sql'], '/api/account': ['./database/schema.sql','./database/seed.sql'], '/api/status': ['./database/schema.sql','./database/seed.sql'] },
};
