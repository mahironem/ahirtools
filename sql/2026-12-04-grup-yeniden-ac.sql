BEGIN;

CREATE INDEX gruplar_archive_date_idx
    ON public.gruplar(closed_at)
    WHERE closed_at IS NOT NULL;

CREATE FUNCTION public.grubu_yeniden_ac(p_group_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_group public.gruplar%ROWTYPE;
    v_grant public.kullanici_paketleri%ROWTYPE;
    v_plan public.uyelik_paketleri%ROWTYPE;
    v_now timestamptz;
BEGIN
    SELECT * INTO v_group
    FROM public.gruplar
    WHERE id = p_group_id AND owner_id = v_user
    FOR UPDATE;

    IF NOT FOUND OR NOT EXISTS (
        SELECT 1 FROM public.profiller WHERE id = v_user
    ) THEN
        RAISE EXCEPTION 'Grubu yeniden açma yetkiniz yok.'
            USING ERRCODE = '42501';
    END IF;

    IF v_group.closed_at IS NULL THEN
        RAISE EXCEPTION 'Grup zaten açık.'
            USING ERRCODE = '22023';
    END IF;

    PERFORM 1 FROM public.game_worlds
    WHERE id = v_group.world_id AND status = 'active'
        AND sync_enabled = true AND map_radius = 200
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Oyun dünyası aktif değil.';
    END IF;

    -- Serialize with group creation and incoming transfers.
    UPDATE public.kullanici_paketleri k
    SET plan_code = k.plan_code
    WHERE k.user_id = v_user
    RETURNING k.* INTO v_grant;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Aktif grup aboneliği gerekli.'
            USING ERRCODE = '42501';
    END IF;

    SELECT * INTO STRICT v_plan
    FROM public.uyelik_paketleri
    WHERE code = v_grant.plan_code
    FOR SHARE;

    v_now := clock_timestamp();

    IF v_group.closed_at + interval '720 hours' <= v_now THEN
        RAISE EXCEPTION '30 günlük arşiv süresi dolmuş.';
    END IF;

    IF NOT v_plan.personal_pro OR v_plan.group_limit < 1
        OR v_grant.starts_at > v_now
        OR v_grant.expires_at <= v_now THEN
        RAISE EXCEPTION 'Aktif grup aboneliği gerekli.'
            USING ERRCODE = '42501';
    END IF;

    IF (
        SELECT count(*) FROM public.gruplar
        WHERE owner_id = v_user AND closed_at IS NULL
    ) >= v_plan.group_limit THEN
        RAISE EXCEPTION 'Grup oluşturma kontenjanınız dolu.';
    END IF;

    IF (
        SELECT count(*) FROM public.grup_uyeleri
        WHERE group_id = p_group_id
    ) > v_plan.member_limit
    OR (
        SELECT count(*) FROM public.grup_uyeleri
        WHERE group_id = p_group_id AND delegated_plan
    ) > v_plan.delegated_planner_limit THEN
        RAISE EXCEPTION 'Mevcut paket kontenjanı yetersiz.';
    END IF;

    UPDATE public.gruplar
    SET closed_at = NULL
    WHERE id = p_group_id;

    RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.grubu_yeniden_ac(uuid)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.grubu_yeniden_ac(uuid)
    TO authenticated;

COMMIT;
