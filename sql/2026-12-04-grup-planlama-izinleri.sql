BEGIN;

ALTER TABLE public.grup_uyeleri
    ADD COLUMN delegated_plan boolean NOT NULL DEFAULT false,
    ADD CONSTRAINT grup_uyeleri_delegated_plan_check
        CHECK (NOT delegated_plan OR can_plan);

CREATE FUNCTION public.grup_planlama_izni_ver(
    p_group_id uuid,
    p_user_id uuid,
    p_can_plan boolean
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_group public.gruplar%ROWTYPE;
    v_limit integer;
    v_starts timestamptz;
    v_expires timestamptz;
    v_has_pro boolean;
BEGIN
    IF v_user IS NULL OR p_can_plan IS NULL THEN
        RAISE EXCEPTION 'Geçersiz yetkilendirme isteği.'
            USING ERRCODE = '42501';
    END IF;

    -- Same serialization row used by group joins.
    UPDATE public.gruplar g
    SET name = g.name
    WHERE g.id = p_group_id AND g.owner_id = v_user
    RETURNING g.* INTO v_group;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Planlama yetkisi verme hakkınız yok.'
            USING ERRCODE = '42501';
    END IF;

    IF p_user_id IS NULL OR p_user_id = v_user OR NOT EXISTS (
        SELECT 1 FROM public.grup_uyeleri u
        JOIN public.profiller p ON p.id = u.user_id
        WHERE u.group_id = p_group_id AND u.user_id = p_user_id
    ) THEN
        RAISE EXCEPTION 'Geçerli bir grup üyesi seçilmelidir.'
            USING ERRCODE = '22023';
    END IF;

    -- Revocation remains possible even after the owner's grant expires.
    IF NOT p_can_plan THEN
        UPDATE public.grup_uyeleri
        SET can_plan = false, delegated_plan = false
        WHERE group_id = p_group_id AND user_id = p_user_id;
        RETURN false;
    END IF;

    PERFORM 1 FROM public.game_worlds
    WHERE id = v_group.world_id AND status = 'active'
        AND sync_enabled = true AND map_radius = 200
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Oyun dünyası aktif değil.'
            USING ERRCODE = '42501';
    END IF;

    SELECT p.delegated_planner_limit, k.starts_at, k.expires_at
    INTO v_limit, v_starts, v_expires
    FROM public.kullanici_paketleri k
    JOIN public.uyelik_paketleri p ON p.code = k.plan_code
    WHERE k.user_id = v_user AND p.group_limit > 0
    FOR SHARE OF k, p;

    IF NOT FOUND OR v_starts > clock_timestamp()
        OR v_expires <= clock_timestamp() THEN
        RAISE EXCEPTION 'Aktif grup aboneliği gerekli.'
            USING ERRCODE = '42501';
    END IF;

    SELECT EXISTS (
        SELECT 1 FROM public.kullanici_paketleri k
        JOIN public.uyelik_paketleri p ON p.code = k.plan_code
        WHERE k.user_id = p_user_id AND p.personal_pro
            AND k.starts_at <= clock_timestamp()
            AND k.expires_at > clock_timestamp()
    ) INTO v_has_pro;

    IF NOT v_has_pro AND (
        SELECT count(*) FROM public.grup_uyeleri
        WHERE group_id = p_group_id AND delegated_plan
            AND user_id <> p_user_id
    ) >= v_limit THEN
        RAISE EXCEPTION 'Ek planlama kontenjanı dolu.';
    END IF;

    UPDATE public.grup_uyeleri
    SET can_plan = true, delegated_plan = NOT v_has_pro
    WHERE group_id = p_group_id AND user_id = p_user_id;

    RETURN true;
END;
$$;

CREATE FUNCTION public.grup_planlama_hakki(p_group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.gruplar g
        JOIN public.grup_uyeleri u ON u.group_id = g.id
        JOIN public.profiller pr ON pr.id = u.user_id
        JOIN public.game_worlds w ON w.id = g.world_id
        JOIN public.kullanici_paketleri k ON k.user_id = g.owner_id
        JOIN public.uyelik_paketleri p ON p.code = k.plan_code
        WHERE g.id = p_group_id AND u.user_id = auth.uid()
            AND u.can_plan
            AND w.status = 'active' AND w.sync_enabled = true
            AND w.map_radius = 200 AND p.group_limit > 0
            AND k.starts_at <= statement_timestamp()
            AND k.expires_at > statement_timestamp()
            AND (
                EXISTS (
                    SELECT 1 FROM public.kullanici_paketleri kp
                    JOIN public.uyelik_paketleri up
                        ON up.code = kp.plan_code
                    WHERE kp.user_id = u.user_id
                        AND up.personal_pro
                        AND kp.starts_at <= statement_timestamp()
                        AND kp.expires_at > statement_timestamp()
                )
                OR (
                    u.delegated_plan
                    AND (
                        SELECT count(*) FROM public.grup_uyeleri du
                        WHERE du.group_id = g.id AND du.delegated_plan
                    ) <= p.delegated_planner_limit
                )
            )
    );
$$;

REVOKE ALL ON FUNCTION
    public.grup_planlama_izni_ver(uuid, uuid, boolean),
    public.grup_planlama_hakki(uuid)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.grup_planlama_izni_ver(uuid, uuid, boolean),
    public.grup_planlama_hakki(uuid)
    TO authenticated;

COMMIT;
