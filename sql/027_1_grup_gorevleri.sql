BEGIN;
SET LOCAL lock_timeout='5s';

ALTER TABLE public.operasyonlar ADD COLUMN atanan_uye_id uuid,
  ADD CONSTRAINT operasyon_atama_grup CHECK (atanan_uye_id IS NULL OR group_id IS NOT NULL),
  ADD CONSTRAINT operasyon_atama_uyelik FOREIGN KEY (group_id, atanan_uye_id)
    REFERENCES public.grup_uyeleri(group_id,user_id) ON DELETE SET NULL (atanan_uye_id);
CREATE INDEX operasyon_atanan_idx ON public.operasyonlar(group_id,atanan_uye_id,cikis_saati)
  WHERE atanan_uye_id IS NOT NULL;

-- The planner supplies game details only. Scope and creator come from the session.
CREATE FUNCTION public.grup_gorevi_olustur(p_grup uuid, p_uye uuid, p_gorev jsonb)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE dunya uuid; gorev public.operasyonlar%ROWTYPE; yeni_id bigint;
BEGIN
  SELECT g.world_id INTO dunya FROM public.gruplar g
  WHERE g.id=p_grup AND g.closed_at IS NULL AND public.grup_planlama_hakki(g.id)
  FOR SHARE;
  IF dunya IS NULL OR NOT public.grup_planlama_hakki(p_grup) THEN
    RAISE EXCEPTION 'Grup planlama yetkisi gerekli' USING ERRCODE='42501';
  END IF;
  PERFORM 1 FROM public.grup_uyeleri WHERE group_id=p_grup AND user_id=p_uye FOR KEY SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Hedef grup üyesi olmalı' USING ERRCODE='22023'; END IF;
  IF jsonb_typeof(p_gorev) IS DISTINCT FROM 'object' OR
    p_gorev - ARRAY['saldiran_oyuncu','saldiran_koordinat','hedef_oyuncu','hedef_koordinat',
      'saldiri_turu','asker_hizi','papuc','tilsim','sure','cikis_saati','varis_saati',
      'saldiri_sayisi','turnuva_yeri','oyuncu_notu'] <> '{}'::jsonb THEN
    RAISE EXCEPTION 'Geçersiz görev alanları' USING ERRCODE='22023';
  END IF;
  SELECT * INTO gorev FROM jsonb_populate_record(NULL::public.operasyonlar,p_gorev);
  IF gorev.varis_saati < gorev.cikis_saati OR coalesce(gorev.saldiri_sayisi,1)<1 THEN
    RAISE EXCEPTION 'Geçersiz görev zamanı veya saldırı sayısı' USING ERRCODE='22023';
  END IF;
  INSERT INTO public.operasyonlar(group_id,world_id,owner_id,atanan_uye_id,
    saldiran_oyuncu,saldiran_koordinat,hedef_oyuncu,hedef_koordinat,saldiri_turu,
    asker_hizi,papuc,tilsim,sure,cikis_saati,varis_saati,saldiri_sayisi,turnuva_yeri,oyuncu_notu)
  VALUES(p_grup,dunya,auth.uid(),p_uye,gorev.saldiran_oyuncu,gorev.saldiran_koordinat,
    gorev.hedef_oyuncu,gorev.hedef_koordinat,gorev.saldiri_turu,gorev.asker_hizi,
    gorev.papuc,gorev.tilsim,gorev.sure,gorev.cikis_saati,gorev.varis_saati,
    coalesce(gorev.saldiri_sayisi,1),gorev.turnuva_yeri,gorev.oyuncu_notu) RETURNING id INTO yeni_id;
  RETURN yeni_id;
END $$;

CREATE FUNCTION public.grup_gorevlerim(p_grup uuid)
RETURNS SETOF public.operasyonlar LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT o.* FROM public.operasyonlar o
  JOIN public.gruplar g ON (g.id,g.world_id)=(o.group_id,o.world_id)
  JOIN public.grup_uyeleri u ON u.group_id=g.id AND u.user_id=o.atanan_uye_id
  JOIN public.game_worlds w ON w.id=g.world_id
  JOIN public.kullanici_paketleri k ON k.user_id=g.owner_id
  JOIN public.uyelik_paketleri p ON p.code=k.plan_code
  WHERE g.id=p_grup AND g.closed_at IS NULL AND u.user_id=auth.uid()
    AND w.status='active' AND w.sync_enabled AND w.map_radius=200 AND p.group_limit>0
    AND k.starts_at<=statement_timestamp() AND statement_timestamp()<k.expires_at
  ORDER BY o.cikis_saati,o.id;
$$;
REVOKE ALL ON FUNCTION public.grup_gorevi_olustur(uuid,uuid,jsonb),public.grup_gorevlerim(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_gorevi_olustur(uuid,uuid,jsonb),public.grup_gorevlerim(uuid) TO authenticated;
COMMIT;
