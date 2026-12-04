BEGIN;

CREATE FUNCTION public.grup_davetlerini_listele(p_group_id uuid)
RETURNS TABLE (
    id uuid,
    created_at timestamptz,
    expires_at timestamptz,
    max_uses integer,
    used_count integer,
    revoked_at timestamptz,
    status text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF auth.uid() IS NULL OR NOT EXISTS (
        SELECT 1 FROM public.gruplar g
        WHERE g.id = p_group_id AND g.owner_id = auth.uid()
    ) THEN
        RAISE EXCEPTION 'Davet yönetme yetkiniz yok.'
            USING ERRCODE = '42501';
    END IF;

    RETURN QUERY
    SELECT d.id, d.created_at, d.expires_at,
        d.max_uses, d.used_count, d.revoked_at,
        CASE
            WHEN d.revoked_at IS NOT NULL THEN 'revoked'
            WHEN d.expires_at <= clock_timestamp() THEN 'expired'
            WHEN d.used_count >= d.max_uses THEN 'exhausted'
            ELSE 'active'
        END
    FROM public.grup_davetleri d
    WHERE d.group_id = p_group_id
    ORDER BY d.created_at DESC, d.id;
END;
$$;

CREATE FUNCTION public.grup_davetini_iptal_et(
    p_group_id uuid,
    p_invite_id uuid
)
RETURNS timestamptz
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_revoked_at timestamptz;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Davet yönetme yetkiniz yok.'
            USING ERRCODE = '42501';
    END IF;

    -- Group first, invitation second; use the same lock order when joining.
    PERFORM 1 FROM public.gruplar g
    WHERE g.id = p_group_id AND g.owner_id = auth.uid()
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Davet yönetme yetkiniz yok.'
            USING ERRCODE = '42501';
    END IF;

    UPDATE public.grup_davetleri d
    SET revoked_at = coalesce(d.revoked_at, clock_timestamp())
    WHERE d.id = p_invite_id AND d.group_id = p_group_id
    RETURNING d.revoked_at INTO v_revoked_at;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Davet bulunamadı.'
            USING ERRCODE = '22023';
    END IF;

    RETURN v_revoked_at;
END;
$$;

REVOKE ALL ON FUNCTION
    public.grup_davetlerini_listele(uuid),
    public.grup_davetini_iptal_et(uuid, uuid)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.grup_davetlerini_listele(uuid),
    public.grup_davetini_iptal_et(uuid, uuid)
    TO authenticated;

COMMIT;
