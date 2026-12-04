-- AhirTools: authenticated group creation; no direct client table writes.
BEGIN;

CREATE FUNCTION public.grup_olustur(p_world_id uuid, p_name text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_name text := btrim(p_name);
    v_grant public.kullanici_paketleri%ROWTYPE;
    v_limit integer;
    v_member_limit integer;
    v_group uuid;
    v_now timestamptz;
BEGIN
    IF v_user IS NULL OR NOT EXISTS (
        SELECT 1 FROM public.profiller WHERE id = v_user
    ) THEN
        RAISE EXCEPTION 'Geçerli kullanıcı profili gerekli.'
            USING ERRCODE = '42501';
    END IF;

    IF v_name IS NULL OR char_length(v_name) NOT BETWEEN 1 AND 80 THEN
        RAISE EXCEPTION 'Grup adı 1-80 karakter olmalıdır.'
            USING ERRCODE = '22023';
    END IF;

    PERFORM 1 FROM public.game_worlds
    WHERE id = p_world_id AND status = 'active'
        AND sync_enabled = true AND map_radius = 200
    FOR SHARE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Aktif oyun dünyası bulunamadı.'
            USING ERRCODE = '22023';
    END IF;

    -- Serialize creation attempts on the account grant. The no-op update
    -- creates a row version, so higher-isolation concurrent transactions
    -- cannot silently use a stale count; failed requests roll back.
    UPDATE public.kullanici_paketleri AS k
    SET plan_code = k.plan_code
    WHERE k.user_id = v_user
    RETURNING k.* INTO v_grant;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Grup oluşturma hakkınız yok.'
            USING ERRCODE = '42501';
    END IF;

    SELECT group_limit, member_limit
    INTO v_limit, v_member_limit
    FROM public.uyelik_paketleri
    WHERE code = v_grant.plan_code
    FOR SHARE;

    v_now := clock_timestamp();

    IF NOT FOUND OR v_limit < 1 OR v_member_limit < 1
        OR v_grant.starts_at > v_now
        OR v_grant.expires_at <= v_now THEN
        RAISE EXCEPTION 'Aktif grup oluşturma hakkınız yok.'
            USING ERRCODE = '42501';
    END IF;

    IF (SELECT count(*) FROM public.gruplar
        WHERE owner_id = v_user) >= v_limit THEN
        RAISE EXCEPTION 'Grup oluşturma kontenjanınız dolu.';
    END IF;

    INSERT INTO public.gruplar (world_id, owner_id, name)
    VALUES (p_world_id, v_user, v_name)
    RETURNING id INTO v_group;

    INSERT INTO public.grup_uyeleri (
        group_id, user_id, role, can_plan
    )
    VALUES (v_group, v_user, 'manager', true);

    RETURN v_group;
END;
$$;

REVOKE ALL ON FUNCTION public.grup_olustur(uuid, text)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.grup_olustur(uuid, text)
    TO authenticated;

COMMIT;
