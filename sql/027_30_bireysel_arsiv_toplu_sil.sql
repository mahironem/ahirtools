-- Seçilen bireysel geçmiş kayıtlarını tek işlemde siler; güncel ordulara dokunmaz.
BEGIN;
SET LOCAL lock_timeout = '5s';
DO $$ BEGIN
  IF to_regprocedure('public.bireysel_ordu_gecmisi_toplu_sil(uuid,bigint[])') IS NOT NULL
     OR to_regprocedure('public.bireysel_ordu_gecmisi_sil(bigint,uuid)') IS NULL
     OR to_regprocedure('public.kisisel_pro_aktif()') IS NULL
     OR NOT EXISTS (SELECT 1 FROM pg_class WHERE oid='public.ordu_gecmisi'::regclass AND relrowsecurity)
  THEN RAISE EXCEPTION 'Arşiv önkoşulları sağlanmadı; migration uygulanmadı.'; END IF;
END $$;
CREATE OR REPLACE FUNCTION public.bireysel_ordu_gecmisi_toplu_sil(p_world uuid, p_ids bigint[])
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_deleted integer; v_count integer;
BEGIN
  IF auth.uid() IS NULL OR NOT public.kisisel_pro_aktif() THEN
    RAISE EXCEPTION 'Arşivi silme yetkiniz yok.' USING ERRCODE = '42501';
  END IF;
  v_count := cardinality(p_ids);
  IF p_world IS NULL OR v_count IS NULL OR v_count < 1 OR v_count > 10000
     OR array_position(p_ids,NULL) IS NOT NULL
     OR (SELECT count(DISTINCT id) FROM unnest(p_ids) AS t(id)) <> v_count THEN
    RAISE EXCEPTION 'Geçersiz kayıt seçimi.' USING ERRCODE = '22023';
  END IF;
  DELETE FROM public.ordu_gecmisi h
  WHERE h.id = ANY(p_ids) AND h.world_id=p_world
    AND h.owner_id=auth.uid() AND h.group_id IS NULL;
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  IF v_deleted <> v_count THEN
    RAISE EXCEPTION 'Bazı kayıtlar bulunamadı veya erişiminiz yok; hiçbir kayıt silinmedi.' USING ERRCODE = '42501';
  END IF;
  RETURN v_deleted;
END $$;
REVOKE ALL ON FUNCTION public.bireysel_ordu_gecmisi_toplu_sil(uuid,bigint[]) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.bireysel_ordu_gecmisi_toplu_sil(uuid,bigint[]) TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
