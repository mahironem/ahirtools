-- AhirTools: oyuncu notları ve ordu kayıt geçmişi (test projesi).
BEGIN;

CREATE TABLE public.oyuncu_notlari (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    world_id uuid NOT NULL REFERENCES public.game_worlds(id) ON DELETE RESTRICT,
    player_name text NOT NULL CHECK (char_length(btrim(player_name)) BETWEEN 1 AND 200),
    note_text text NOT NULL CHECK (char_length(btrim(note_text)) BETWEEN 1 AND 2000),
    created_at timestamptz NOT NULL DEFAULT now(),
    author_id uuid NOT NULL DEFAULT auth.uid()
);
CREATE INDEX oyuncu_notlari_world_player_idx
    ON public.oyuncu_notlari(world_id, player_name, id DESC);

CREATE TABLE public.ordu_gecmisi (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    world_id uuid NOT NULL REFERENCES public.game_worlds(id) ON DELETE RESTRICT,
    army_id bigint NOT NULL,
    player_name text NOT NULL,
    event_type text NOT NULL CHECK (event_type IN ('baseline','insert','update','delete')),
    recorded_at timestamptz NOT NULL DEFAULT now(),
    snapshot jsonb NOT NULL
);
-- army_id intentionally has no FK to ordular: history survives deletion.
CREATE INDEX ordu_gecmisi_world_player_idx
    ON public.ordu_gecmisi(world_id, player_name, id DESC);

ALTER TABLE public.oyuncu_notlari ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ordu_gecmisi ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.oyuncu_notlari, public.ordu_gecmisi FROM PUBLIC, anon, authenticated;
REVOKE ALL ON SEQUENCE public.oyuncu_notlari_id_seq, public.ordu_gecmisi_id_seq FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON public.oyuncu_notlari TO authenticated;
GRANT USAGE ON SEQUENCE public.oyuncu_notlari_id_seq TO authenticated;
GRANT SELECT ON public.ordu_gecmisi TO authenticated;

CREATE POLICY oyuncu_notlari_admin_select ON public.oyuncu_notlari FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiller p WHERE p.id = (SELECT auth.uid()) AND p.rol = 'admin'));
CREATE POLICY oyuncu_notlari_admin_insert ON public.oyuncu_notlari FOR INSERT TO authenticated
WITH CHECK (author_id = (SELECT auth.uid()) AND EXISTS
    (SELECT 1 FROM public.profiller p WHERE p.id = (SELECT auth.uid()) AND p.rol = 'admin'));
CREATE POLICY ordu_gecmisi_admin_select ON public.ordu_gecmisi FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiller p WHERE p.id = (SELECT auth.uid()) AND p.rol = 'admin'));

CREATE FUNCTION public.ordu_gecmisi_kaydet()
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
    INSERT INTO public.ordu_gecmisi(world_id, army_id, player_name, event_type, snapshot)
    VALUES (rec.world_id, rec.id, coalesce(rec.kullanici_adi, ''), lower(TG_OP),
        jsonb_build_object('koy_adi', rec.koy_adi, 'x_koordinat', rec.x_koordinat,
            'y_koordinat', rec.y_koordinat, 'irk', rec.irk,
            'guc_puani', rec.guc_puani, 'asker_verileri', rec.asker_verileri,
            'son_guncelleme', rec.son_guncelleme));
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.ordu_gecmisi_kaydet() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER ordu_gecmisi_trigger
AFTER INSERT OR UPDATE OF asker_verileri OR DELETE ON public.ordular
FOR EACH ROW EXECUTE FUNCTION public.ordu_gecmisi_kaydet();

-- Existing rows are the starting point, not reconstructed historical updates.
INSERT INTO public.ordu_gecmisi(world_id, army_id, player_name, event_type, snapshot)
SELECT world_id, id, coalesce(kullanici_adi, ''), 'baseline',
    jsonb_build_object('koy_adi', koy_adi, 'x_koordinat', x_koordinat,
        'y_koordinat', y_koordinat, 'irk', irk, 'guc_puani', guc_puani,
        'asker_verileri', asker_verileri, 'son_guncelleme', son_guncelleme)
FROM public.ordular;

COMMIT;
