BEGIN;
SET LOCAL lock_timeout='5s';
DO $$ BEGIN
 IF to_regprocedure('public.grup_savunma_toplu_sil(uuid,bigint[])') IS NOT NULL OR to_regprocedure('public.grup_savunma_kahraman_dogrula()') IS NOT NULL OR NOT EXISTS(SELECT 1 FROM pg_trigger WHERE tgrelid='public.operasyonlar'::regclass AND tgname='savunma_stok' AND tgenabled='O') THEN RAISE EXCEPTION 'Beklenmeyen grup savunma şeması'; END IF;
END $$;
CREATE FUNCTION public.grup_savunma_kahraman_dogrula() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NEW.group_id IS NULL OR NEW.saldiri_turu IS DISTINCT FROM 'Savunma' THEN RETURN NEW; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(NEW.group_id::text,27123));
 IF TG_OP='INSERT' AND (NEW.cikis_saati IS NULL OR NEW.varis_saati IS NULL OR NEW.cikis_saati<=statement_timestamp() OR NEW.varis_saati<=NEW.cikis_saati) THEN RAISE EXCEPTION 'Savunma görevinin çıkış veya varış zamanı geçersiz'; END IF;
 IF NEW.oyuncu_notu ~* '(^| · )Kahraman:[[:space:]]*Var( · |$)' AND EXISTS (
 SELECT 1 FROM public.operasyonlar o WHERE o.group_id=NEW.group_id AND o.world_id=NEW.world_id AND o.saldiri_turu='Savunma'
 AND o.atanan_uye_id IS NOT DISTINCT FROM NEW.atanan_uye_id AND lower(trim(o.saldiran_oyuncu))=lower(trim(NEW.saldiran_oyuncu))
 AND o.id IS DISTINCT FROM NEW.id AND (o.varis_saati IS NULL OR o.varis_saati>statement_timestamp())
 AND o.oyuncu_notu ~* '(^| · )Kahraman:[[:space:]]*Var( · |$)'
 ) THEN RAISE EXCEPTION 'Bu oyuncunun kahramanı varış zamanı gelmemiş başka bir görevde kullanılıyor.'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER zz_grup_savunma_kahraman BEFORE INSERT OR UPDATE OF saldiri_turu,saldiran_oyuncu,atanan_uye_id,oyuncu_notu,varis_saati ON public.operasyonlar FOR EACH ROW EXECUTE FUNCTION public.grup_savunma_kahraman_dogrula();
CREATE FUNCTION public.grup_savunma_toplu_sil(p_grup uuid,p_ids bigint[]) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE n integer; deleted integer;
BEGIN
 IF auth.uid() IS NULL OR p_grup IS NULL OR NOT public.grup_planlama_hakki(p_grup) THEN RAISE EXCEPTION 'Grup planlama yetkisi gerekli' USING ERRCODE='42501'; END IF;
 n:=cardinality(p_ids);
 IF n IS NULL OR n<1 OR n>10000 OR array_position(p_ids,NULL) IS NOT NULL OR (SELECT count(DISTINCT id) FROM unnest(p_ids) t(id))<>n THEN RAISE EXCEPTION 'Geçersiz görev seçimi' USING ERRCODE='22023'; END IF;
 DELETE FROM public.operasyonlar WHERE group_id=p_grup AND saldiri_turu='Savunma' AND id=ANY(p_ids);
 GET DIAGNOSTICS deleted=ROW_COUNT;
 IF deleted<>n THEN RAISE EXCEPTION 'Bazı görevler bulunamadı veya yetkiniz yok; hiçbir görev silinmedi' USING ERRCODE='42501'; END IF;
 RETURN deleted;
END $$;
REVOKE ALL ON FUNCTION public.grup_savunma_kahraman_dogrula(),public.grup_savunma_toplu_sil(uuid,bigint[]) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.grup_savunma_toplu_sil(uuid,bigint[]) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
