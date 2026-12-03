-- Manual migration 002: daily map snapshot storage.
-- Run in ahirtools-test only, after 001_game_worlds.sql.
BEGIN;

CREATE TABLE public.map_snapshots (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    world_id uuid NOT NULL REFERENCES public.game_worlds(id),
    snapshot_date date NOT NULL,
    fetched_at timestamptz NOT NULL DEFAULT now(),
    status text NOT NULL DEFAULT 'loading'
        CHECK (status IN ('loading', 'ready')),
    village_count integer NOT NULL DEFAULT 0
        CHECK (village_count >= 0),
    source_sha256 text NOT NULL
        CHECK (source_sha256 ~ '^[0-9a-f]{64}$'),
    UNIQUE (world_id, snapshot_date),
    CHECK (status <> 'ready' OR village_count > 0)
);

CREATE TABLE public.map_villages (
    snapshot_id uuid NOT NULL
        REFERENCES public.map_snapshots(id) ON DELETE CASCADE,
    village_id integer NOT NULL CHECK (village_id > 0),
    tile_id integer NOT NULL,
    x integer NOT NULL,
    y integer NOT NULL,
    tribe smallint NOT NULL CHECK (tribe > 0),
    village_name text NOT NULL,
    player_id integer NOT NULL CHECK (player_id >= 0),
    player_name text NOT NULL,
    alliance_id integer NOT NULL CHECK (alliance_id >= 0),
    alliance_tag text NOT NULL,
    population integer NOT NULL CHECK (population >= 0),
    region text,
    is_capital boolean,
    is_city boolean,
    is_harbor boolean,
    victory_points integer,
    PRIMARY KEY (snapshot_id, village_id),
    UNIQUE (snapshot_id, x, y)
);

CREATE INDEX map_villages_player_idx
ON public.map_villages (snapshot_id, player_id);

CREATE INDEX map_villages_alliance_idx
ON public.map_villages (snapshot_id, alliance_id);

ALTER TABLE public.map_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.map_villages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.map_snapshots, public.map_villages
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.map_snapshots, public.map_villages TO service_role;

COMMIT;

SELECT tablename AS tablo, rowsecurity AS rls_aktif,
       has_table_privilege('anon', 'public.' || quote_ident(tablename),
           'SELECT, INSERT, UPDATE, DELETE') AS misafir_erisim,
       has_table_privilege('authenticated', 'public.' || quote_ident(tablename),
           'SELECT, INSERT, UPDATE, DELETE') AS uye_erisim
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('game_worlds', 'map_snapshots', 'map_villages')
ORDER BY tablename;
