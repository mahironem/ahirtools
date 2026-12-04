BEGIN;

CREATE FUNCTION public.grup_uyeligini_sonlandir(
    p_group_id uuid,
    p_user_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_owner uuid;
BEGIN
    IF v_user IS NULL OR p_user_id IS NULL THEN
        RAISE EXCEPTION 'Üyelik sonlandırma yetkiniz yok.'
            USING ERRCODE = '42501';
    END IF;

    -- Serialize with joining and permission changes.
    UPDATE public.gruplar g
    SET name = g.name
    WHERE g.id = p_group_id
        AND (
            g.owner_id = v_user
            OR (
                p_user_id = v_user
                AND EXISTS (
                    SELECT 1 FROM public.grup_uyeleri u
                    WHERE u.group_id = g.id AND u.user_id = v_user
                )
            )
        )
    RETURNING g.owner_id INTO v_owner;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Üyelik sonlandırma yetkiniz yok.'
            USING ERRCODE = '42501';
    END IF;

    IF p_user_id = v_owner THEN
        RAISE EXCEPTION 'Kurucu üyeliği doğrudan sonlandırılamaz.'
            USING ERRCODE = '22023';
    END IF;

    DELETE FROM public.grup_uyeleri
    WHERE group_id = p_group_id
        AND user_id = p_user_id;

    RETURN FOUND;
END;
$$;

REVOKE ALL ON FUNCTION
    public.grup_uyeligini_sonlandir(uuid, uuid)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.grup_uyeligini_sonlandir(uuid, uuid)
    TO authenticated;

COMMIT;
