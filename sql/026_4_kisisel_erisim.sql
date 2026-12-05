BEGIN;
SET LOCAL lock_timeout = '5s';

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['ordular','ordu_gecmisi','rakipler','operasyonlar','oyuncu_notlari'] LOOP
    IF NOT EXISTS (SELECT FROM pg_class c JOIN pg_policy p ON p.polrelid=c.oid
      WHERE c.oid=format('public.%I',t)::regclass AND c.relrowsecurity
      AND NOT p.polpermissive AND p.polname='kisisel_kapsam_koruma' AND p.polcmd='*')
    THEN RAISE EXCEPTION 'Eksik kapsam koruması: %', t; END IF;
  END LOOP;
END $$;

CREATE FUNCTION public.kisisel_pro_aktif() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT FROM public.kullanici_paketleri k
    JOIN public.uyelik_paketleri p ON p.code=k.plan_code
    WHERE k.user_id=auth.uid() AND p.personal_pro
      AND k.starts_at <= statement_timestamp() AND statement_timestamp() < k.expires_at
  );
$$;
REVOKE ALL ON FUNCTION public.kisisel_pro_aktif() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.kisisel_pro_aktif() TO authenticated;

DROP POLICY ordular_admin_erisim ON public.ordular;
CREATE POLICY kisisel_ordu ON public.ordular FOR ALL TO authenticated
USING (owner_id=(SELECT auth.uid()) AND group_id IS NULL
  AND EXISTS (SELECT FROM public.profiller WHERE id=(SELECT auth.uid())))
WITH CHECK (owner_id=(SELECT auth.uid()) AND group_id IS NULL
  AND (kullanici_id IS NULL OR kullanici_id=(SELECT auth.uid()))
  AND EXISTS (SELECT FROM public.profiller WHERE id=(SELECT auth.uid())));

DROP POLICY ordu_gecmisi_admin_select ON public.ordu_gecmisi;
CREATE POLICY kisisel_gecmis ON public.ordu_gecmisi FOR SELECT TO authenticated
USING (owner_id=(SELECT auth.uid()) AND group_id IS NULL AND (SELECT public.kisisel_pro_aktif()));

DROP POLICY rakipler_admin_erisim ON public.rakipler;
DROP POLICY operasyonlar_admin_erisim ON public.operasyonlar;
DROP POLICY oyuncu_notlari_admin_select ON public.oyuncu_notlari;
DROP POLICY oyuncu_notlari_admin_insert ON public.oyuncu_notlari;
DROP POLICY oyuncu_notlari_admin_update ON public.oyuncu_notlari;
DROP POLICY oyuncu_notlari_admin_delete ON public.oyuncu_notlari;
CREATE POLICY kisisel_rakip ON public.rakipler FOR ALL TO authenticated
USING (owner_id=(SELECT auth.uid()) AND group_id IS NULL AND (SELECT public.kisisel_pro_aktif()));
CREATE POLICY kisisel_operasyon ON public.operasyonlar FOR ALL TO authenticated
USING (owner_id=(SELECT auth.uid()) AND group_id IS NULL AND (SELECT public.kisisel_pro_aktif()));
CREATE POLICY kisisel_not ON public.oyuncu_notlari FOR ALL TO authenticated
USING (owner_id=(SELECT auth.uid()) AND group_id IS NULL AND (SELECT public.kisisel_pro_aktif()))
WITH CHECK (owner_id=(SELECT auth.uid()) AND group_id IS NULL AND author_id=(SELECT auth.uid())
  AND (SELECT public.kisisel_pro_aktif()));
COMMIT;
