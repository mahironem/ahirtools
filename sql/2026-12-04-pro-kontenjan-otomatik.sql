BEGIN;

-- Scheduled future grants are not supported yet. Activation is an actual
-- assignment write at or after the grant's start, not a calendar-only event.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM public.kullanici_paketleri
        WHERE starts_at > clock_timestamp()
    ) THEN
        RAISE EXCEPTION 'İleri tarihli paket ataması var.';
    END IF;
END;
$$;

CREATE TABLE public.planlama_kilitleri (
    user_id uuid PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE
);

ALTER TABLE public.planlama_kilitleri ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.planlama_kilitleri
    FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.planlama_kilitle(p_user_id uuid)
RETURNS void
LANGUAGE sql
SET search_path = ''
AS $$
    INSERT INTO public.planlama_kilitleri AS l (user_id)
    VALUES (p_user_id)
    ON CONFLICT (user_id)
    DO UPDATE SET user_id = l.user_id;
$$;

ALTER FUNCTION public.grup_planlama_izni_ver(uuid, uuid, boolean)
    RENAME TO grup_planlama_izni_ver_internal;

REVOKE ALL ON FUNCTION
    public.grup_planlama_izni_ver_internal(uuid, uuid, boolean)
    FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.grup_planlama_izni_ver(
    p_group_id uuid, p_user_id uuid, p_can_plan boolean
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF auth.uid() IS NULL OR p_can_plan IS NULL
        OR p_user_id IS NULL OR p_user_id = auth.uid()
        OR NOT EXISTS (
            SELECT 1 FROM public.gruplar
            WHERE id = p_group_id AND owner_id = auth.uid()
        )
        OR NOT EXISTS (
            SELECT 1 FROM public.grup_uyeleri
            WHERE group_id = p_group_id AND user_id = p_user_id
        ) THEN
        RAISE EXCEPTION 'Planlama yetkisi verme hakkınız yok.'
            USING ERRCODE = '42501';
    END IF;

    PERFORM public.planlama_kilitle(p_user_id);

    RETURN public.grup_planlama_izni_ver_internal(
        p_group_id, p_user_id, p_can_plan
    );
END;
$$;

CREATE FUNCTION public.pro_kontenjanini_bosalt()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_pro boolean;
BEGIN
    IF TG_OP = 'UPDATE' THEN
        IF NEW.user_id = OLD.user_id
            AND NEW.plan_code = OLD.plan_code
            AND NEW.starts_at = OLD.starts_at
            AND NEW.expires_at = OLD.expires_at THEN
            RETURN NEW;
        END IF;
    END IF;

    IF NEW.starts_at > clock_timestamp() THEN
        RAISE EXCEPTION 'İleri tarihli paket ataması henüz desteklenmiyor.';
    END IF;

    PERFORM public.planlama_kilitle(NEW.user_id);

    SELECT personal_pro INTO STRICT v_pro
    FROM public.uyelik_paketleri
    WHERE code = NEW.plan_code
    FOR SHARE;

    IF v_pro AND NEW.expires_at > clock_timestamp() THEN
        UPDATE public.grup_uyeleri
        SET delegated_plan = false
        WHERE user_id = NEW.user_id AND delegated_plan;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER pro_kontenjanini_bosalt_trigger
AFTER INSERT OR UPDATE ON public.kullanici_paketleri
FOR EACH ROW EXECUTE FUNCTION public.pro_kontenjanini_bosalt();

CREATE FUNCTION public.pro_paket_degisikligi()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_user uuid;
BEGIN
    IF NEW.personal_pro AND NOT OLD.personal_pro THEN
        FOR v_user IN
            SELECT user_id FROM public.kullanici_paketleri
            WHERE plan_code = NEW.code
                AND starts_at <= clock_timestamp()
                AND expires_at > clock_timestamp()
            ORDER BY user_id
        LOOP
            PERFORM public.planlama_kilitle(v_user);
            UPDATE public.grup_uyeleri
            SET delegated_plan = false
            WHERE user_id = v_user AND delegated_plan;
        END LOOP;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER pro_paket_degisikligi_trigger
AFTER UPDATE OF personal_pro ON public.uyelik_paketleri
FOR EACH ROW EXECUTE FUNCTION public.pro_paket_degisikligi();

REVOKE ALL ON FUNCTION
    public.planlama_kilitle(uuid),
    public.pro_kontenjanini_bosalt(),
    public.pro_paket_degisikligi(),
    public.grup_planlama_izni_ver(uuid, uuid, boolean)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION
    public.grup_planlama_izni_ver(uuid, uuid, boolean)
    TO authenticated;

-- Reconcile existing active Pro holders without restoring any reservation.
UPDATE public.grup_uyeleri u
SET delegated_plan = false
WHERE u.delegated_plan AND EXISTS (
    SELECT 1 FROM public.kullanici_paketleri k
    JOIN public.uyelik_paketleri p ON p.code = k.plan_code
    WHERE k.user_id = u.user_id AND p.personal_pro
        AND k.starts_at <= clock_timestamp()
        AND k.expires_at > clock_timestamp()
);

COMMIT;
