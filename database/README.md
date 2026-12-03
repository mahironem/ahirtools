# map.sql ingestion (test)

Parser: lib/map-sql.js. Run node tests/map-sql.test.js with Node.js.

Only data values from x_world INSERT statements are parsed. SQL is never executed. The current 16-field layout and legacy 11-field layout are accepted. Unexpected statements, unknown tribe codes, duplicate identities and malformed records are rejected. Live source compatibility must be checked with an actual downloaded file before enabling collection.

Next: authenticated server-side import into import_map_snapshot, source-date verification, world activation and scheduler. Existing legacy APIs are unchanged. Do not put Supabase privileged keys in browser code or GitHub source.
