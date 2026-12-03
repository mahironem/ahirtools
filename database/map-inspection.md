# First real-file compatibility check

A user-supplied Europe 11 map.sql was tested locally with the parser from e1cb561. 11,057 rows, 1,329,060 bytes, UTF-8, coordinates -200..200; all tile IDs matched (200-y)*401+x+201. No raw map data is committed. File contents do not encode an authoritative snapshot date; do not infer it from upload time.

Read-only protected endpoint: GET /api/map-inspect, Authorization: Bearer CRON_SECRET (at least 32 random characters). Set AHIR_SUPABASE_URL to the test project's URL and AHIR_SUPABASE_SECRET_KEY to a dedicated sb_secret_ key in the ahirtools-test Vercel project only. Never put secrets in source or URLs. The endpoint refuses other Supabase project URLs, validates the stored world host, rejects redirects, limits downloaded map size to 16 MiB, and returns only aggregate data and source headers. No imports or cron schedule enabled. Confirm source timestamp and actual world timezone before implementing date assignment.

Run node tests/map-inspect.test.js locally with Node 20+; live deployment and real HTTP requests still require verification.
