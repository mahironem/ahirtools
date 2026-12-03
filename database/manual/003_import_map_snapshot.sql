-- Manual migration 003: atomic daily map import and eight-snapshot retention.
-- Run in ahirtools-test only, after 002_map_snapshots.sql.
BEGIN;

CREATE FUNCTION public.import_map_snapshot(
    p_world_id uuid,
    p_snapshot_date date,
    p_source_sha256 text,
    p_villages jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    v_world_status text;
    v_existing public.map_snapshots%ROWTYPE;
    v_latest public.map_snapshots%ROWTYPE;
    v_snapshot_id uuid;
    v_count integer;
    v_inserted integer;
    v_deleted integer;
BEGIN
    IF p_snapshot_date IS NULL
       OR p_source_sha256 IS NULL
       OR p_source_sha256 !~ '^[0-9a-f]{64}$'
       OR jsonb_typeof(p_villages) IS DISTINCT FROM 'array' THEN
        RAISE EXCEPTION 'Invalid snapshot input';
    END IF;

    v_count := jsonb_array_length(p_villages);
    IF v_count < 1 OR v_count > 100000 THEN
        RAISE EXCEPTION 'Invalid village count';
    END IF;

    SELECT status INTO v_world_status
    FROM public.game_worlds
    WHERE id = p_world_id
    FOR UPDATE;

    IF NOT FOUND OR v_world_status = 'ended' THEN
        RAISE EXCEPTION 'Unknown or ended world';
    END IF;

    SELECT * INTO v_existing
    FROM public.map_snapshots
    WHERE world_id = p_world_id
      AND snapshot_date = p_snapshot_date;

    IF FOUND THEN
        IF v_existing.status = 'ready'
           AND v_existing.source_sha256 = p_source_sha256
           AND v_existing.village_count = v_count THEN
            RETURN jsonb_build_object(
                'status', 'already_exists',
                'snapshot_id', v_existing.id,
                'village_count', v_existing.village_count
            );
        END IF;
        RAISE EXCEPTION 'Conflicting snapshot for this date';
    END IF;

    SELECT * INTO v_latest
    FROM public.map_snapshots
    WHERE world_id = p_world_id AND status = 'ready'
    ORDER BY snapshot_date DESC LIMIT 1;

    IF FOUND THEN
        IF p_snapshot_date <= v_latest.snapshot_date THEN
            RAISE EXCEPTION 'Snapshot date is not newer';
        END IF;
        IF v_count::bigint * 2 < v_latest.village_count THEN
            RAISE EXCEPTION 'Village count dropped over 50 percent; review required';
        END IF;
    END IF;

    INSERT INTO public.map_snapshots
        (world_id, snapshot_date, source_sha256)
    VALUES (p_world_id, p_snapshot_date, p_source_sha256)
    RETURNING id INTO v_snapshot_id;

    INSERT INTO public.map_villages (
        snapshot_id, village_id, tile_id, x, y, tribe,
        village_name, player_id, player_name,
        alliance_id, alliance_tag, population, region,
        is_capital, is_city, is_harbor, victory_points
    )
    SELECT v_snapshot_id, r.village_id, r.tile_id, r.x, r.y,
        r.tribe, r.village_name, r.player_id, r.player_name,
        r.alliance_id, r.alliance_tag, r.population, r.region,
        r.is_capital, r.is_city, r.is_harbor, r.victory_points
    FROM jsonb_populate_recordset(
        NULL::public.map_villages, p_villages
    ) AS r;

    GET DIAGNOSTICS v_inserted = ROW_COUNT;
    IF v_inserted <> v_count THEN
        RAISE EXCEPTION 'Village count mismatch';
    END IF;

    UPDATE public.map_snapshots
    SET status = 'ready', village_count = v_inserted
    WHERE id = v_snapshot_id;

    DELETE FROM public.map_snapshots
    WHERE id IN (
        SELECT id FROM public.map_snapshots
        WHERE world_id = p_world_id AND status = 'ready'
        ORDER BY snapshot_date DESC OFFSET 8
    );

    GET DIAGNOSTICS v_deleted = ROW_COUNT;

    RETURN jsonb_build_object(
        'status', 'imported',
        'snapshot_id', v_snapshot_id,
        'village_count', v_inserted,
        'deleted_snapshots', v_deleted
    );
END;
$$;

REVOKE ALL ON FUNCTION public.import_map_snapshot(uuid,date,text,jsonb)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.import_map_snapshot(uuid,date,text,jsonb)
TO service_role;

COMMIT;

SELECT
    has_function_privilege('anon',
        'public.import_map_snapshot(uuid,date,text,jsonb)',
        'EXECUTE') AS misafir,
    has_function_privilege('authenticated',
        'public.import_map_snapshot(uuid,date,text,jsonb)',
        'EXECUTE') AS uye,
    has_function_privilege('service_role',
        'public.import_map_snapshot(uuid,date,text,jsonb)',
        'EXECUTE') AS arka_uc;
