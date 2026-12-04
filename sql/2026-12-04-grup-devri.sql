BEGIN;

CREATE TABLE public.grup_devirleri (
    group_id uuid PRIMARY KEY
        REFERENCES public.gruplar(id) ON DELETE CASCADE,
    owner_id uuid NOT NULL,
    target_id uuid NOT NULL,
    expires_at timestamptz NOT NULL,
    CHECK (owner_id <> target_id),
    FOREIGN KEY (group_id, target_id)
        REFERENCES public.grup_uyeleri(group_id, user_id)
        ON DELETE CASCADE
);

ALTER TABLE public.grup_devirleri ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.grup_devirleri FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.grup_devir_teklifi(
    p_group_id uuid, p_target_id uuid
)
RETURNS timestamptz
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
    v_owner uuid := auth.uid();
    v_expires timestamptz;
BEGIN
    PERFORM 1 FROM public.gruplar
    WHERE id = p_group_id AND owner_id = v_owner
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Devir yetkiniz yok.' USING ERRCODE = '42501';
    END IF;

    IF p_target_id IS NULL OR p_target_id = v_owner OR NOT EXISTS (
        SELECT 1 FROM public.grup_uyeleri u
        JOIN public.profiller p ON p.id = u.user_id
        WHERE u.group_id = p_group_id AND u.user_id = p_target_id
    ) THEN
        RAISE EXCEPTION 'Başka bir grup üyesi seçilmelidir.';
    END IF;

    v_expires := clock_timestamp() + interval '48 hours';

    INSERT INTO public.grup_devirleri (
        group_id, owner_id, target_id, expires_at
    )
    VALUES (p_group_id, v_owner, p_target_id, v_expires)
    ON CONFLICT (group_id) DO UPDATE SET
        owner_id = EXCLUDED.owner_id,
        target_id = EXCLUDED.target_id,
        expires_at = EXCLUDED.expires_at;

    RETURN v_expires;
END;
$$;

CREATE FUNCTION public.grup_devrini_kabul_et(p_group_id uuid)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_group public.gruplar%ROWTYPE;
    v_offer public.grup_devirleri%ROWTYPE;
    v_grant public.kullanici_paketleri%ROWTYPE;
    v_plan public.uyelik_paketleri%ROWTYPE;
    v_now timestamptz;
BEGIN
    IF v_user IS NULL THEN
        RAISE EXCEPTION 'Devir yetkiniz yok.' USING ERRCODE = '42501';
    END IF;

    SELECT * INTO v_group FROM public.gruplar
    WHERE id = p_group_id FOR UPDATE;

    SELECT * INTO v_offer FROM public.grup_devirleri
    WHERE group_id = p_group_id AND target_id = v_user
        AND owner_id = v_group.owner_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Geçerli devir teklifi yok.' USING ERRCODE = '42501';
    END IF;

    PERFORM 1 FROM public.game_worlds
    WHERE id = v_group.world_id AND status = 'active'
        AND sync_enabled AND map_radius = 200
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Oyun dünyası aktif değil.';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM public.profiller WHERE id = v_user) THEN
        RAISE EXCEPTION 'Geçerli kullanıcı profili gerekli.' USING ERRCODE = '42501';
    END IF;

    -- Same account row as group creation; serializes incoming transfers
    -- and new group creation for this owner.
    UPDATE public.kullanici_paketleri k SET plan_code = k.plan_code
    WHERE k.user_id = v_user RETURNING k.* INTO v_grant;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Aktif grup aboneliği gerekli.' USING ERRCODE = '42501';
    END IF;

    SELECT * INTO STRICT v_plan FROM public.uyelik_paketleri
    WHERE code = v_grant.plan_code FOR SHARE;

    v_now := clock_timestamp();

    IF v_offer.expires_at <= v_now THEN
        RAISE EXCEPTION 'Devir teklifinin süresi dolmuş.';
    END IF;

    IF NOT v_plan.personal_pro OR v_plan.group_limit < 1
        OR v_grant.starts_at > v_now OR v_grant.expires_at <= v_now THEN
        RAISE EXCEPTION 'Aktif grup aboneliği gerekli.' USING ERRCODE = '42501';
    END IF;

    IF (SELECT count(*) FROM public.gruplar
        WHERE owner_id = v_user) >= v_plan.group_limit THEN
        RAISE EXCEPTION 'Grup oluşturma kontenjanınız dolu.';
    END IF;

    IF (SELECT count(*) FROM public.grup_uyeleri
        WHERE group_id = p_group_id) > v_plan.member_limit
        OR (SELECT count(*) FROM public.grup_uyeleri
            WHERE group_id = p_group_id AND delegated_plan
                AND user_id NOT IN (v_user, v_group.owner_id))
            > v_plan.delegated_planner_limit THEN
        RAISE EXCEPTION 'Yeni kurucunun kontenjanı yetersiz.';
    END IF;

    UPDATE public.grup_uyeleri
    SET role = 'member', can_plan = false, delegated_plan = false
    WHERE group_id = p_group_id AND user_id = v_group.owner_id;

    UPDATE public.grup_uyeleri
    SET role = 'manager', can_plan = true, delegated_plan = false
    WHERE group_id = p_group_id AND user_id = v_user;

    UPDATE public.gruplar SET owner_id = v_user
    WHERE id = p_group_id;

    UPDATE public.grup_davetleri
    SET revoked_at = clock_timestamp()
    WHERE group_id = p_group_id AND revoked_at IS NULL;

    DELETE FROM public.grup_devirleri WHERE group_id = p_group_id;

    RETURN true;
END;
$$;

CREATE FUNCTION public.grup_devrini_iptal_et(p_group_id uuid)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
    PERFORM 1 FROM public.gruplar WHERE id = p_group_id FOR UPDATE;

    DELETE FROM public.grup_devirleri
    WHERE group_id = p_group_id
        AND auth.uid() IN (owner_id, target_id);

    RETURN FOUND;
END;
$$;

REVOKE ALL ON FUNCTION
    public.grup_devir_teklifi(uuid, uuid),
    public.grup_devrini_kabul_et(uuid),
    public.grup_devrini_iptal_et(uuid)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.grup_devir_teklifi(uuid, uuid),
    public.grup_devrini_kabul_et(uuid),
    public.grup_devrini_iptal_et(uuid)
    TO authenticated;

COMMIT;
