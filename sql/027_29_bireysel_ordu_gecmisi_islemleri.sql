BEGIN;
SET LOCAL lock_timeout = '5s';

-- Yalnızca bireysel arşiv satırını değiştirir; ordular tablosuna dokunmaz.
CREATE OR REPLACE FUNCTION public.bireysel_ordu_gecmisi_duzenle(
  p_id bigint, p_world uuid, p_asker jsonb, p_ty integer, p_guc bigint
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.kisisel_pro_aktif() THEN
    RAISE EXCEPTION 'Arşivi düzenleme yetkiniz yok.' USING ERRCODE = '42501';
  END IF;
  IF jsonb_typeof(p_asker) IS DISTINCT FROM 'object' OR octet_length(p_asker::text)>50000
     OR p_guc IS NULL OR p_guc<0 OR p_guc>9000000000000000 OR (p_ty IS NOT NULL AND p_ty NOT BETWEEN 0 AND 20) THEN
    RAISE EXCEPTION 'Geçersiz ordu bilgisi.' USING ERRCODE = '22023';
  END IF;
  UPDATE public.ordu_gecmisi h
     SET snapshot = jsonb_set(jsonb_set(COALESCE(h.snapshot,'{}'::jsonb), '{asker_verileri}',p_asker,true), '{guc_puani}',to_jsonb(p_guc),true)
        || CASE WHEN p_ty IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('turnuva_yeri',p_ty) END
   WHERE h.id=p_id AND h.world_id=p_world AND h.group_id IS NULL AND h.owner_id=auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Geçmiş kaydı bulunamadı veya yetkiniz yok.' USING ERRCODE = '42501'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.bireysel_ordu_gecmisi_sil(p_id bigint, p_world uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.kisisel_pro_aktif() THEN
    RAISE EXCEPTION 'Arşivi silme yetkiniz yok.' USING ERRCODE = '42501';
  END IF;
  DELETE FROM public.ordu_gecmisi h
   WHERE h.id=p_id AND h.world_id=p_world AND h.group_id IS NULL AND h.owner_id=auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Geçmiş kaydı bulunamadı veya yetkiniz yok.' USING ERRCODE = '42501'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.bireysel_ordu_gecmisi_duzenle(bigint,uuid,jsonb,integer,bigint) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.bireysel_ordu_gecmisi_sil(bigint,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.bireysel_ordu_gecmisi_duzenle(bigint,uuid,jsonb,integer,bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.bireysel_ordu_gecmisi_sil(bigint,uuid) TO authenticated;
NOTIFY pgrst, 'reload schema';
COMMIT;
