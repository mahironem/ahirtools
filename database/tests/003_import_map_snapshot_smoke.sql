-- Rollback-only smoke test. Run after migration 003 in ahirtools-test.
BEGIN;
SET LOCAL ROLE service_role;

DO $$
DECLARE
    w1 uuid := gen_random_uuid();
    w2 uuid := gen_random_uuid();
    d date := current_date - 10;
    payload jsonb;
    result jsonb;
    i integer;
BEGIN
    INSERT INTO public.game_worlds (id, name, hostname, region, speed)
    VALUES
      (w1, 'Arşiv testi A', 'test-' || w1 || '.travian.com', 'Test', 1),
      (w2, 'Arşiv testi B', 'test-' || w2 || '.travian.com', 'Test', 1);

    SELECT jsonb_agg(jsonb_build_object(
        'village_id', n, 'tile_id', n,
        'x', n, 'y', 0, 'tribe', 1,
        'village_name', 'Test köyü', 'player_id', 1,
        'player_name', 'Test oyuncusu',
        'alliance_id', 0, 'alliance_tag', '',
        'population', 100
    )) INTO payload
    FROM generate_series(1, 3) AS g(n);

    PERFORM public.import_map_snapshot(w2, d + 1, repeat('b', 64), payload);

    FOR i IN 1..9 LOOP
        result := public.import_map_snapshot(
            w1, d + i, repeat(i::text, 64), payload
        );
        IF result->>'status' IS DISTINCT FROM 'imported'
           OR (result->>'deleted_snapshots')::integer IS DISTINCT FROM
              (CASE WHEN i = 9 THEN 1 ELSE 0 END) THEN
            RAISE EXCEPTION 'Arşiv aktarım testi başarısız: %', i;
        END IF;
    END LOOP;

    result := public.import_map_snapshot(w1, d + 9, repeat('9', 64), payload);
    IF result->>'status' IS DISTINCT FROM 'already_exists' THEN
        RAISE EXCEPTION 'Tekrar aktarım testi başarısız';
    END IF;

    BEGIN
        PERFORM public.import_map_snapshot(
            w1, d + 10, repeat('a', 64),
            jsonb_build_array(payload->0, payload->0, payload->2)
        );
        RAISE EXCEPTION 'Hatalı kayıt kabul edildi';
    EXCEPTION WHEN unique_violation THEN
        NULL;
    END;

    BEGIN
        PERFORM public.import_map_snapshot(
            w1, d + 10, repeat('c', 64),
            jsonb_build_array(payload->0)
        );
        RAISE EXCEPTION 'Eksik dosya kabul edildi';
    EXCEPTION WHEN raise_exception THEN
        IF SQLERRM <> 'Village count dropped over 50 percent; review required' THEN
            RAISE;
        END IF;
    END;

    IF (SELECT count(*) FROM public.map_snapshots
        WHERE world_id = w1 AND status = 'ready') <> 8
       OR (SELECT count(*) FROM public.map_snapshots
           WHERE world_id = w1) <> 8
       OR EXISTS (SELECT 1 FROM public.map_snapshots
           WHERE world_id = w1
           AND snapshot_date NOT BETWEEN d + 2 AND d + 9)
       OR (SELECT count(*) FROM public.map_villages v
           JOIN public.map_snapshots s ON s.id = v.snapshot_id
           WHERE s.world_id = w1) <> 24
       OR (SELECT count(*) FROM public.map_snapshots
           WHERE world_id = w2) <> 1
       OR (SELECT count(*) FROM public.map_villages v
           JOIN public.map_snapshots s ON s.id = v.snapshot_id
           WHERE s.world_id = w2) <> 3 THEN
        RAISE EXCEPTION 'Arşiv bütünlüğü veya dünya ayrımı testi başarısız';
    END IF;
END;
$$;

ROLLBACK;

SELECT 'BAŞARILI' AS sonuc,
       '8 görüntü, tekrar kontrolü, hatalı aktarım ve dünya ayrımı' AS testler;
