BEGIN;

LOCK TABLE public.ordular, public.rakipler,
    public.operasyonlar, public.oyuncu_notlari,
    public.ordu_gecmisi IN ACCESS EXCLUSIVE MODE;

-- The group and record must refer to the same game world.
ALTER TABLE public.gruplar
    ADD CONSTRAINT gruplar_id_world_key UNIQUE (id, world_id);

DO $$
DECLARE
    v_admin uuid;
    v_table text;
BEGIN
    SELECT id INTO STRICT v_admin
    FROM public.profiller WHERE rol = 'admin';

    IF EXISTS (
        SELECT 1 FROM public.ordular
        WHERE kullanici_id IS NOT NULL AND kullanici_id <> v_admin
    ) OR EXISTS (
        SELECT 1 FROM public.oyuncu_notlari
        WHERE author_id <> v_admin
    ) THEN
        RAISE EXCEPTION 'Eski kayıtlarda farklı sahip bulundu; işlem durduruldu.';
    END IF;

    FOREACH v_table IN ARRAY ARRAY[
        'ordular', 'rakipler', 'operasyonlar',
        'oyuncu_notlari', 'ordu_gecmisi'
    ]
    LOOP
        EXECUTE format(
            'ALTER TABLE public.%I
             ADD COLUMN owner_id uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
             ADD COLUMN group_id uuid,
             ADD FOREIGN KEY (group_id, world_id)
                 REFERENCES public.gruplar(id, world_id) ON DELETE RESTRICT',
            v_table
        );

        EXECUTE format(
            'UPDATE public.%I SET owner_id = $1', v_table
        ) USING v_admin;

        EXECUTE format(
            'ALTER TABLE public.%I
             ALTER COLUMN owner_id SET NOT NULL,
             ALTER COLUMN owner_id SET DEFAULT auth.uid()',
            v_table
        );

        EXECUTE format(
            'CREATE INDEX %I ON public.%I(owner_id, world_id)
             WHERE group_id IS NULL',
            v_table || '_personal_scope_idx', v_table
        );

        EXECUTE format(
            'CREATE INDEX %I ON public.%I(group_id, world_id)
             WHERE group_id IS NOT NULL',
            v_table || '_group_scope_idx', v_table
        );

        -- Add restrictive scope guard without widening existing admin access.
        EXECUTE format(
            'CREATE POLICY kisisel_kapsam_koruma ON public.%I
             AS RESTRICTIVE FOR ALL TO authenticated
             USING (group_id IS NULL AND owner_id = (SELECT auth.uid()))
             WITH CHECK (group_id IS NULL AND owner_id = (SELECT auth.uid()))',
            v_table
        );
    END LOOP;
END;
$$;

CREATE FUNCTION public.kayit_kapsamini_koru()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    IF NEW.owner_id IS DISTINCT FROM OLD.owner_id
        OR NEW.group_id IS DISTINCT FROM OLD.group_id
        OR NEW.world_id IS DISTINCT FROM OLD.world_id
        OR NEW.id IS DISTINCT FROM OLD.id THEN
        RAISE EXCEPTION 'Kaydın sahipliği veya kapsamı değiştirilemez.'
            USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
END;
$$;

DO $$
DECLARE
    v_table text;
BEGIN
    FOREACH v_table IN ARRAY ARRAY[
        'ordular', 'rakipler', 'operasyonlar',
        'oyuncu_notlari', 'ordu_gecmisi'
    ]
    LOOP
        EXECUTE format(
            'CREATE TRIGGER kayit_kapsamini_koru_trigger
             BEFORE UPDATE ON public.%I
             FOR EACH ROW EXECUTE FUNCTION public.kayit_kapsamini_koru()',
            v_table
        );
    END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.ordu_gecmisi_kaydet()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    rec public.ordular%ROWTYPE;
BEGIN
    IF TG_OP = 'DELETE' THEN
        rec := OLD;
    ELSE
        rec := NEW;
    END IF;

    INSERT INTO public.ordu_gecmisi (
        world_id, army_id, player_name, event_type,
        owner_id, group_id, snapshot
    )
    VALUES (
        rec.world_id, rec.id, coalesce(rec.kullanici_adi, ''),
        lower(TG_OP), rec.owner_id, rec.group_id,
        jsonb_build_object(
            'koy_adi', rec.koy_adi,
            'x_koordinat', rec.x_koordinat,
            'y_koordinat', rec.y_koordinat,
            'irk', rec.irk,
            'guc_puani', rec.guc_puani,
            'asker_verileri', rec.asker_verileri,
            'son_guncelleme', rec.son_guncelleme
        )
    );

    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION
    public.kayit_kapsamini_koru(),
    public.ordu_gecmisi_kaydet()
    FROM PUBLIC, anon, authenticated;

COMMIT;
