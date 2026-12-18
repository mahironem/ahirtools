BEGIN;
SET LOCAL lock_timeout = '5s';

-- Arşiv okuma işlevi üyelik, paket, dünya, paylaşım ve rol sınırlarını uygular.
CREATE FUNCTION public.grup_ordu_gecmisi_toplu_sil(p_grup uuid, p_ids bigint[])
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_count integer; v_deleted integer;
BEGIN
  v_count := cardinality(p_ids);
  IF auth.uid() IS NULL OR p_grup IS NULL OR v_count IS NULL OR v_count < 1 OR v_count > 10000
     OR array_position(p_ids,NULL) IS NOT NULL
     OR (SELECT count(DISTINCT id) FROM unnest(p_ids) t(id)) <> v_count THEN
    RAISE EXCEPTION 'Geçersiz arşiv seçimi.' USING ERRCODE = '22023';
  END IF;
  DELETE FROM public.ordu_gecmisi h
   WHERE h.group_id=p_grup AND h.id=ANY(p_ids)
     AND h.id IN (SELECT id FROM public.grup_ordu_gecmisi(p_grup));
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  IF v_deleted <> v_count THEN
    RAISE EXCEPTION 'Bazı kayıtlar bulunamadı veya yetkiniz yok. Hiçbir kayıt silinmedi.' USING ERRCODE = '42501';
  END IF;
  RETURN v_deleted;
END $$;

CREATE FUNCTION public.grup_ordu_gecmisi_duzenle(p_grup uuid, p_id bigint, p_asker jsonb, p_ty integer, p_guc bigint)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (SELECT 1 FROM public.grup_ordu_gecmisi(p_grup) h WHERE h.id=p_id) THEN
    RAISE EXCEPTION 'Kayıt bulunamadı veya düzenleme yetkiniz yok.' USING ERRCODE = '42501';
  END IF;
  IF jsonb_typeof(p_asker) IS DISTINCT FROM 'object' OR octet_length(p_asker::text)>50000
    OR p_guc IS NULL OR p_guc<0 OR p_guc>9000000000000000 OR (p_ty IS NOT NULL AND p_ty NOT BETWEEN 0 AND 20) THEN
    RAISE EXCEPTION 'Geçersiz ordu bilgisi.' USING ERRCODE = '22023';
  END IF;
  UPDATE public.ordu_gecmisi h SET snapshot=jsonb_set(jsonb_set(COALESCE(h.snapshot,'{}'::jsonb),'{asker_verileri}',p_asker,true),'{guc_puani}',to_jsonb(p_guc),true)
    || CASE WHEN p_ty IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('turnuva_yeri',p_ty) END
   WHERE h.group_id=p_grup AND h.id=p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Kayıt bulunamadı.' USING ERRCODE='42501'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.grup_ordu_gecmisi_toplu_sil(uuid,bigint[]), public.grup_ordu_gecmisi_duzenle(uuid,bigint,jsonb,integer,bigint) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.grup_ordu_gecmisi_toplu_sil(uuid,bigint[]), public.grup_ordu_gecmisi_duzenle(uuid,bigint,jsonb,integer,bigint) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
