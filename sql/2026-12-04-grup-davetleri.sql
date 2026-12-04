BEGIN;

CREATE TABLE public.grup_davetleri (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id uuid NOT NULL
        REFERENCES public.gruplar(id) ON DELETE CASCADE,
    token_hash bytea NOT NULL UNIQUE
        CHECK (octet_length(token_hash) = 32),
    created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    max_uses integer NOT NULL CHECK (max_uses > 0),
    used_count integer NOT NULL DEFAULT 0
        CHECK (used_count >= 0 AND used_count <= max_uses),
    revoked_at timestamptz,
    CHECK (expires_at > created_at)
);

CREATE INDEX grup_davetleri_group_idx
    ON public.grup_davetleri(group_id);

ALTER TABLE public.grup_davetleri ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.grup_davetleri
    FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.grup_daveti_olustur(
    p_group_id uuid,
    p_max_uses integer DEFAULT 1,
    p_days integer DEFAULT 7
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_grant public.kullanici_paketleri%ROWTYPE;
    v_limit integer;
    v_now timestamptz;
    v_token text;
BEGIN
    IF v_user IS NULL OR NOT EXISTS (
        SELECT 1 FROM public.profiller WHERE id = v_user
    ) THEN
        RAISE EXCEPTION 'Geçerli kullanıcı profili gerekli.'
            USING ERRCODE = '42501';
    END IF;

    PERFORM 1 FROM public.gruplar g
    JOIN public.game_worlds w ON w.id = g.world_id
    WHERE g.id = p_group_id AND g.owner_id = v_user
        AND w.status = 'active' AND w.sync_enabled = true
    FOR SHARE OF g, w;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Davet oluşturma yetkiniz yok.'
            USING ERRCODE = '42501';
    END IF;

    SELECT k.* INTO v_grant
    FROM public.kullanici_paketleri k
    WHERE k.user_id = v_user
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

    IF p_max_uses IS NULL OR p_max_uses NOT BETWEEN 1 AND v_limit
        OR p_days IS NULL OR p_days NOT BETWEEN 1 AND 30 THEN
        RAISE EXCEPTION 'Geçersiz davet süresi veya kullanım sınırı.'
            USING ERRCODE = '22023';
    END IF;

    v_token := replace(gen_random_uuid()::text, '-', '')
        || replace(gen_random_uuid()::text, '-', '');

    INSERT INTO public.grup_davetleri (
        group_id, token_hash, created_by, created_at,
        expires_at, max_uses
    )
    VALUES (
        p_group_id, sha256(convert_to(v_token, 'UTF8')),
        v_user, v_now,
        v_now + make_interval(days => p_days), p_max_uses
    );

    RETURN v_token;
END;
$$;

REVOKE ALL ON FUNCTION public.grup_daveti_olustur(uuid, integer, integer)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.grup_daveti_olustur(uuid, integer, integer)
    TO authenticated;

COMMIT;
