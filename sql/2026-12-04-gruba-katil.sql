BEGIN;

CREATE FUNCTION public.gruba_katil(p_token text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_hash bytea;
    v_group_id uuid;
    v_group public.gruplar%ROWTYPE;
    v_invite public.grup_davetleri%ROWTYPE;
    v_grant public.kullanici_paketleri%ROWTYPE;
    v_limit integer;
    v_now timestamptz;
BEGIN
    IF v_user IS NULL OR NOT EXISTS (
        SELECT 1 FROM public.profiller WHERE id = v_user
    ) THEN
        RAISE EXCEPTION 'Geçerli kullanıcı profili gerekli.'
            USING ERRCODE = '42501';
    END IF;

    IF p_token IS NULL OR length(p_token) <> 64
        OR p_token !~ '^[0-9a-f]{64}$' THEN
        RAISE EXCEPTION 'Geçersiz davet bağlantısı.'
            USING ERRCODE = '22023';
    END IF;

    v_hash := sha256(convert_to(p_token, 'UTF8'));

    SELECT group_id INTO v_group_id
    FROM public.grup_davetleri
    WHERE token_hash = v_hash;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Geçersiz davet bağlantısı.'
            USING ERRCODE = '22023';
    END IF;

    -- Serialize joins across all invitations to the same group.
    -- Change the row version to prevent stale counts at higher isolation.
    -- Lock order matches invitation revocation: group before invite.
    UPDATE public.gruplar g
    SET name = g.name
    WHERE g.id = v_group_id
    RETURNING g.* INTO v_group;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Geçersiz davet bağlantısı.'
            USING ERRCODE = '22023';
    END IF;

    SELECT d.* INTO v_invite
    FROM public.grup_davetleri d
    WHERE d.group_id = v_group_id AND d.token_hash = v_hash
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Geçersiz davet bağlantısı.'
            USING ERRCODE = '22023';
    END IF;

    PERFORM 1 FROM public.game_worlds
    WHERE id = v_group.world_id
        AND status = 'active' AND sync_enabled = true
        AND map_radius = 200
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Oyun dünyası aktif değil.'
            USING ERRCODE = '42501';
    END IF;

    SELECT k.* INTO v_grant
    FROM public.kullanici_paketleri k
    WHERE k.user_id = v_group.owner_id
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Aktif grup aboneliği gerekli.'
            USING ERRCODE = '42501';
    END IF;

    SELECT p.member_limit INTO v_limit
    FROM public.uyelik_paketleri p
    WHERE p.code = v_grant.plan_code AND p.group_limit > 0
    FOR SHARE;

    v_now := clock_timestamp();

    IF NOT FOUND OR v_limit < 1
        OR v_grant.starts_at > v_now
        OR v_grant.expires_at <= v_now THEN
        RAISE EXCEPTION 'Aktif grup aboneliği gerekli.'
            USING ERRCODE = '42501';
    END IF;

    IF v_invite.revoked_at IS NOT NULL THEN
        RAISE EXCEPTION 'Davet bağlantısı iptal edilmiş.';
    END IF;

    IF v_invite.expires_at <= v_now THEN
        RAISE EXCEPTION 'Davet bağlantısının süresi dolmuş.';
    END IF;

    -- An existing member does not consume another use or a seat.
    IF EXISTS (
        SELECT 1 FROM public.grup_uyeleri
        WHERE group_id = v_group_id AND user_id = v_user
    ) THEN
        RETURN v_group_id;
    END IF;

    IF v_invite.used_count >= v_invite.max_uses THEN
        RAISE EXCEPTION 'Davet bağlantısının kontenjanı dolu.';
    END IF;

    IF (
        SELECT count(*) FROM public.grup_uyeleri
        WHERE group_id = v_group_id
    ) >= v_limit THEN
        RAISE EXCEPTION 'Grubun üye kontenjanı dolu.';
    END IF;

    INSERT INTO public.grup_uyeleri (
        group_id, user_id, role, can_plan
    )
    VALUES (v_group_id, v_user, 'member', false);

    UPDATE public.grup_davetleri
    SET used_count = used_count + 1
    WHERE id = v_invite.id;

    RETURN v_group_id;
END;
$$;

REVOKE ALL ON FUNCTION public.gruba_katil(text)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.gruba_katil(text)
    TO authenticated;

COMMIT;
