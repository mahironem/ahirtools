BEGIN;
SET LOCAL lock_timeout='5s';

-- Keep map player IDs (integer) separate from linked account IDs (UUID).
CREATE OR REPLACE FUNCTION public.grup_ordusu_harita_dogrula()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  v_world uuid;
  v_snapshot uuid;
  v_player integer;
  v_player_name text;
  v_village text;
  v_tribe smallint;
  v_linked_user uuid;
  v_linked_player integer;
BEGIN
  IF NEW.group_id IS NULL THEN RETURN NEW; END IF;
  SELECT world_id INTO v_world FROM public.gruplar WHERE id=NEW.group_id AND closed_at IS NULL;
  IF v_world IS NULL OR NEW.world_id IS DISTINCT FROM v_world THEN
    RAISE EXCEPTION 'Ordu aktif grubun dünyasına ait olmalı' USING ERRCODE='42501';
  END IF;
  SELECT id INTO v_snapshot FROM public.map_snapshots WHERE world_id=v_world AND status='ready'
    ORDER BY snapshot_date DESC,fetched_at DESC LIMIT 1;
  SELECT player_id,player_name,village_name,tribe INTO v_player,v_player_name,v_village,v_tribe
  FROM public.map_villages WHERE snapshot_id=v_snapshot AND x=NEW.x_koordinat AND y=NEW.y_koordinat;
  IF v_player IS NULL THEN RAISE EXCEPTION 'Koordinat son günlük harita görüntüsünde bulunamadı' USING ERRCODE='22023'; END IF;

  IF NEW.owner_id IS NULL THEN
    IF TG_OP='INSERT' THEN
      SELECT user_id INTO v_linked_user FROM public.grup_harita_oyuncu_baglantilari
      WHERE group_id=NEW.group_id AND player_id=v_player;
      IF v_linked_user IS NOT NULL THEN NEW.owner_id:=v_linked_user; END IF;
    END IF;
    IF NEW.owner_id IS NULL AND NOT public.grup_planlama_hakki(NEW.group_id) THEN
      RAISE EXCEPTION 'Bağımsız grup ordusunu yalnızca planlayıcı ekleyebilir' USING ERRCODE='42501';
    END IF;
  ELSE
    SELECT player_id INTO v_linked_player FROM public.grup_harita_oyuncu_baglantilari
    WHERE group_id=NEW.group_id AND user_id=NEW.owner_id;
    IF v_linked_player IS NULL OR v_linked_player<>v_player THEN
      RAISE EXCEPTION 'Koordinat eşleşen üyenin son harita köyü değil' USING ERRCODE='22023';
    END IF;
  END IF;
  NEW.map_player_id:=v_player;
  NEW.kullanici_adi:=v_player_name;
  NEW.koy_adi:=v_village;
  NEW.irk:=CASE v_tribe WHEN 1 THEN 'Roma' WHEN 2 THEN 'Cermen' WHEN 3 THEN 'Galya' WHEN 6 THEN 'Mısır' WHEN 7 THEN 'Hun' ELSE NEW.irk END;
  RETURN NEW;
END $$;

-- Manager entry may update an existing record only if its owner explicitly shared it.
CREATE OR REPLACE FUNCTION public.grup_ordusu_yonetici_kaydet(p_grup uuid,p_ordu_id bigint,p_ordu jsonb)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  v_world uuid;
  v_snapshot uuid;
  v_player integer;
  v_player_name text;
  v_village text;
  v_tribe smallint;
  v_owner uuid;
  v_existing bigint;
  v_existing_owner uuid;
  v_existing_shared boolean;
  v_id bigint;
  v_ordu public.ordular%ROWTYPE;
  v_auto record;
BEGIN
  IF NOT public.grup_planlama_hakki(p_grup) THEN RAISE EXCEPTION 'Grup planlama yetkisi gerekli' USING ERRCODE='42501'; END IF;
  SELECT g.world_id INTO v_world FROM public.gruplar g JOIN public.game_worlds w ON w.id=g.world_id
  WHERE g.id=p_grup AND g.closed_at IS NULL AND w.status='active' AND w.sync_enabled AND w.map_radius=200;
  IF v_world IS NULL THEN RAISE EXCEPTION 'Aktif grup dünyası bulunamadı' USING ERRCODE='42501'; END IF;
  IF jsonb_typeof(p_ordu) IS DISTINCT FROM 'object' OR
     p_ordu-ARRAY['kullanici_adi','koy_adi','x_koordinat','y_koordinat','irk','turnuva_yeri','guc_puani','asker_verileri','durum']<>'{}'::jsonb THEN
    RAISE EXCEPTION 'Geçersiz ordu alanları' USING ERRCODE='22023';
  END IF;
  SELECT * INTO v_ordu FROM jsonb_populate_record(NULL::public.ordular,p_ordu);
  IF v_ordu.x_koordinat IS NULL OR v_ordu.y_koordinat IS NULL OR v_ordu.x_koordinat NOT BETWEEN -200 AND 200 OR
     v_ordu.y_koordinat NOT BETWEEN -200 AND 200 OR jsonb_typeof(v_ordu.asker_verileri) IS DISTINCT FROM 'object' OR
     coalesce(v_ordu.turnuva_yeri,0) NOT BETWEEN 0 AND 20 THEN
    RAISE EXCEPTION 'Geçersiz ordu bilgileri' USING ERRCODE='22023';
  END IF;
  SELECT id INTO v_snapshot FROM public.map_snapshots WHERE world_id=v_world AND status='ready'
    ORDER BY snapshot_date DESC,fetched_at DESC LIMIT 1;
  SELECT player_id,player_name,village_name,tribe INTO v_player,v_player_name,v_village,v_tribe
  FROM public.map_villages WHERE snapshot_id=v_snapshot AND x=v_ordu.x_koordinat AND y=v_ordu.y_koordinat;
  IF v_player IS NULL THEN RAISE EXCEPTION 'Koordinat son günlük harita görüntüsünde bulunamadı' USING ERRCODE='22023'; END IF;
  SELECT user_id INTO v_owner FROM public.grup_harita_oyuncu_baglantilari WHERE group_id=p_grup AND player_id=v_player;
  SELECT * INTO v_auto FROM public.ekip_ordu_otomatik_rol(
    CASE v_tribe WHEN 1 THEN 'Roma' WHEN 2 THEN 'Cermen' WHEN 3 THEN 'Galya' WHEN 6 THEN 'Mısır' WHEN 7 THEN 'Hun' ELSE v_ordu.irk END,
    v_ordu.asker_verileri);

  IF p_ordu_id IS NULL THEN
    SELECT id,owner_id,ekip_paylasimi INTO v_existing,v_existing_owner,v_existing_shared FROM public.ordular
    WHERE group_id=p_grup AND world_id=v_world AND map_player_id=v_player
      AND x_koordinat=v_ordu.x_koordinat AND y_koordinat=v_ordu.y_koordinat
      AND owner_id IS NOT DISTINCT FROM v_owner
    ORDER BY id DESC LIMIT 1 FOR UPDATE;
    IF v_existing IS NOT NULL AND v_existing_shared IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'Bu köydeki üye ordusu yöneticilerle paylaşılmadığı için güncellenemez' USING ERRCODE='42501';
    END IF;
    p_ordu_id:=v_existing;
  ELSE
    SELECT owner_id,ekip_paylasimi INTO v_existing_owner,v_existing_shared FROM public.ordular
    WHERE id=p_ordu_id AND group_id=p_grup AND world_id=v_world FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Grup ordusu bulunamadı' USING ERRCODE='42501'; END IF;
    IF v_existing_shared IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'Bu ordu yöneticilerle paylaşılmadığı için güncellenemez' USING ERRCODE='42501';
    END IF;
  END IF;

  IF p_ordu_id IS NULL THEN
    INSERT INTO public.ordular(group_id,world_id,owner_id,kullanici_adi,koy_adi,x_koordinat,y_koordinat,irk,
      turnuva_yeri,guc_puani,asker_verileri,durum,map_player_id,ekip_paylasimi,ekip_auto_saldiri,ekip_auto_savunma)
    VALUES(p_grup,v_world,v_owner,v_player_name,v_village,v_ordu.x_koordinat,v_ordu.y_koordinat,
      CASE v_tribe WHEN 1 THEN 'Roma' WHEN 2 THEN 'Cermen' WHEN 3 THEN 'Galya' WHEN 6 THEN 'Mısır' WHEN 7 THEN 'Hun' ELSE v_ordu.irk END,
      coalesce(v_ordu.turnuva_yeri,0),coalesce(v_ordu.guc_puani,0),v_ordu.asker_verileri,coalesce(v_ordu.durum,'Aktif'),
      v_player,true,v_auto.saldiri,v_auto.savunma) RETURNING id INTO v_id;
  ELSE
    UPDATE public.ordular SET kullanici_adi=v_player_name,koy_adi=v_village,x_koordinat=v_ordu.x_koordinat,
      y_koordinat=v_ordu.y_koordinat,irk=CASE v_tribe WHEN 1 THEN 'Roma' WHEN 2 THEN 'Cermen' WHEN 3 THEN 'Galya' WHEN 6 THEN 'Mısır' WHEN 7 THEN 'Hun' ELSE v_ordu.irk END,
      turnuva_yeri=coalesce(v_ordu.turnuva_yeri,0),guc_puani=coalesce(v_ordu.guc_puani,0),asker_verileri=v_ordu.asker_verileri,
      durum=coalesce(v_ordu.durum,'Aktif'),son_guncelleme=statement_timestamp(),ekip_paylasimi=true,
      ekip_auto_saldiri=v_auto.saldiri,ekip_auto_savunma=v_auto.savunma
    WHERE id=p_ordu_id AND group_id=p_grup AND world_id=v_world RETURNING id INTO v_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'Grup ordusu güncellenemedi' USING ERRCODE='42501'; END IF;
  END IF;
  RETURN v_id;
END $$;

REVOKE ALL ON FUNCTION public.grup_ordusu_yonetici_kaydet(uuid,bigint,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_ordusu_yonetici_kaydet(uuid,bigint,jsonb) TO authenticated;
REVOKE ALL ON FUNCTION public.grup_ordusu_harita_dogrula() FROM PUBLIC,anon,authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
