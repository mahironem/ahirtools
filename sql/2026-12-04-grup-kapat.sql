BEGIN;

ALTER TABLE public.gruplar
    ADD COLUMN closed_at timestamptz;

CREATE INDEX gruplar_active_owner_idx
    ON public.gruplar(owner_id)
    WHERE closed_at IS NULL;

-- Add the archive guard to the existing RPCs without changing
-- their signatures, grants or other business logic.
-- Abort the entire migration if any expected fragment is missing
-- or ambiguous. The patterns allow the whitespace used in the
-- repository and in the SQL Editor versions.
DO $$
DECLARE
    v_patch record;
    v_definition text;
    v_matches integer;
BEGIN
    FOR v_patch IN
        SELECT * FROM (VALUES
            ('public.grup_olustur(uuid,text)',
             'WHERE owner_id = v_user[[:space:]]*[)]',
             'WHERE owner_id = v_user AND closed_at IS NULL)'),
            ('public.grup_devrini_kabul_et(uuid)',
             'WHERE owner_id = v_user[[:space:]]*[)]',
             'WHERE owner_id = v_user AND closed_at IS NULL)'),
            ('public.grup_daveti_olustur(uuid,integer,integer)',
             'WHERE g.id = p_group_id',
             'WHERE g.id = p_group_id AND g.closed_at IS NULL'),
            ('public.gruba_katil(text)',
             'WHERE g.id = v_group_id',
             'WHERE g.id = v_group_id AND g.closed_at IS NULL'),
            ('public.grup_planlama_izni_ver_internal(uuid,uuid,boolean)',
             'WHERE g.id = p_group_id',
             'WHERE g.id = p_group_id AND g.closed_at IS NULL'),
            ('public.grup_planlama_hakki(uuid)',
             'WHERE g.id = p_group_id',
             'WHERE g.id = p_group_id AND g.closed_at IS NULL'),
            ('public.grup_devir_teklifi(uuid,uuid)',
             'WHERE id = p_group_id AND owner_id = v_owner',
             'WHERE id = p_group_id AND owner_id = v_owner AND closed_at IS NULL'),
            ('public.grup_devrini_kabul_et(uuid)',
             'WHERE id = p_group_id[[:space:]]+FOR UPDATE',
             'WHERE id = p_group_id AND closed_at IS NULL FOR UPDATE')
        ) AS p(signature, pattern, replacement)
    LOOP
        SELECT pg_get_functiondef(to_regprocedure(v_patch.signature))
        INTO v_definition;

        SELECT count(*) INTO v_matches
        FROM regexp_matches(v_definition, v_patch.pattern, 'g');

        IF v_matches <> 1 THEN
            RAISE EXCEPTION 'Arşivleme uyumluluk kontrolü başarısız: %',
                v_patch.signature;
        END IF;

        EXECUTE regexp_replace(
            v_definition, v_patch.pattern, v_patch.replacement
        );
    END LOOP;
END;
$$;

CREATE FUNCTION public.grubu_kapat(
    p_group_id uuid,
    p_confirm_name text
)
RETURNS timestamptz
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_group public.gruplar%ROWTYPE;
    v_closed_at timestamptz;
BEGIN
    SELECT * INTO v_group
    FROM public.gruplar
    WHERE id = p_group_id
        AND owner_id = auth.uid()
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Grubu kapatma yetkiniz yok.'
            USING ERRCODE = '42501';
    END IF;

    IF p_confirm_name IS DISTINCT FROM v_group.name THEN
        RAISE EXCEPTION 'Grup adı doğrulaması başarısız.'
            USING ERRCODE = '22023';
    END IF;

    IF v_group.closed_at IS NOT NULL THEN
        RETURN v_group.closed_at;
    END IF;

    v_closed_at := clock_timestamp();

    UPDATE public.gruplar
    SET closed_at = v_closed_at
    WHERE id = p_group_id;

    UPDATE public.grup_davetleri
    SET revoked_at = v_closed_at
    WHERE group_id = p_group_id
        AND revoked_at IS NULL;

    DELETE FROM public.grup_devirleri
    WHERE group_id = p_group_id;

    RETURN v_closed_at;
END;
$$;

REVOKE ALL ON FUNCTION public.grubu_kapat(uuid, text)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.grubu_kapat(uuid, text)
    TO authenticated;

COMMIT;
