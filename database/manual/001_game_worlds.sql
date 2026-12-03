-- Manual migration 001: game world registry.
-- Apply only to the ahirtools-test Supabase project after confirming its identity.
BEGIN;

CREATE TABLE public.game_worlds (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    hostname text NOT NULL
        CHECK (hostname ~ '^[a-z0-9-]+(\.[a-z0-9-]+)*\.travian\.com$'),
    region text NOT NULL,
    speed integer NOT NULL CHECK (speed > 0),
    started_on date,
    server_timezone text,
    map_radius integer CHECK (map_radius > 0),
    status text NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'active', 'ended')),
    sync_enabled boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    CHECK (NOT sync_enabled OR status = 'active')
);

CREATE UNIQUE INDEX game_worlds_open_hostname_idx
ON public.game_worlds (hostname)
WHERE status IN ('pending', 'active');

ALTER TABLE public.game_worlds ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.game_worlds
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.game_worlds TO service_role;

INSERT INTO public.game_worlds
    (name, hostname, region, speed)
VALUES
    ('Europe 11', 'ts11.x1.europe.travian.com', 'Europe', 1);

COMMIT;

SELECT name, hostname, speed, status, sync_enabled
FROM public.game_worlds;
