BEGIN;
SET LOCAL lock_timeout='5s';

-- Manager-entered group armies may be linked to a verified group member or remain unowned.
ALTER TABLE public.ordular ALTER COLUMN owner_id DROP NOT NULL;
ALTER TABLE public.ordu_gecmisi ALTER COLUMN owner_id DROP NOT NULL;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='public.ordular'::regclass AND conname='ordular_sahipsiz_sadece_grup_ck') THEN
    ALTER TABLE public.ordular ADD CONSTRAINT ordular_sahipsiz_sadece_grup_ck
      CHECK (owner_id IS NOT NULL OR group_id IS NOT NULL) NOT VALID;
  END IF;
END $$;

-- Manager entry resolves the village from the latest map snapshot. A verified linked
-- player becomes the record owner; otherwise owner_id stays NULL and it remains planner-only.
CREATE OR REPLACE FUNCTION public.grup_ordusu_harita_dogrula()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_world uuid; v_snapshot uuid; v_player integer; v_player_name text; v_village text; v_tribe smallint; v_linked_user uuid;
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
    -- On insert, automatically attach only when this exact map player is linked in this group.
    IF TG_OP='INSERT' THEN
      SELECT user_id INTO v_linked_user FROM public.grup_harita_oyuncu_baglantilari
      WHERE group_id=NEW.group_id AND player_id=v_player;
      IF v_linked_user IS NOT NULL THEN NEW.owner_id:=v_linked_user; END IF;
    END IF;
    IF NEW.owner_id IS NULL AND NOT public.grup_planlama_hakki(NEW.group_id) THEN
      RAISE EXCEPTION 'Bağımsız grup ordusunu yalnızca planlayıcı ekleyebilir' USING ERRCODE='42501';
    END IF;
  ELSE
    SELECT player_id INTO v_linked_user FROM public.grup_harita_oyuncu_baglantilari
    WHERE group_id=NEW.group_id AND user_id=NEW.owner_id;
    IF v_linked_user IS NULL OR v_linked_user<>v_player THEN
      RAISE EXCEPTION 'Koordinat eşleşen üyenin son harita köyü değil' USING ERRCODE='22023';
    END IF;
  END IF;
  NEW.map_player_id:=v_player;
  NEW.kullanici_adi:=v_player_name;
  NEW.koy_adi:=v_village;
  NEW.irk:=CASE v_tribe WHEN 1 THEN 'Roma' WHEN 2 THEN 'Cermen' WHEN 3 THEN 'Galya' WHEN 6 THEN 'Mısır' WHEN 7 THEN 'Hun' ELSE NEW.irk END;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.grup_ordusu_yonetici_kaydet(p_grup uuid,p_ordu_id bigint,p_ordu jsonb)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_world uuid; v_snapshot uuid; v_player integer; v_player_name text; v_village text; v_tribe smallint;
        v_owner uuid; v_existing bigint; v_existing_owner uuid; v_id bigint; v_ordu public.ordular%ROWTYPE; v_auto record;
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
    SELECT id,owner_id INTO v_existing,v_existing_owner FROM public.ordular
    WHERE group_id=p_grup AND world_id=v_world AND map_player_id=v_player
      AND x_koordinat=v_ordu.x_koordinat AND y_koordinat=v_ordu.y_koordinat
      AND owner_id IS NOT DISTINCT FROM v_owner
    ORDER BY id DESC LIMIT 1 FOR UPDATE;
    p_ordu_id:=v_existing;
  ELSE
    SELECT owner_id INTO v_existing_owner FROM public.ordular
    WHERE id=p_ordu_id AND group_id=p_grup AND world_id=v_world FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Grup ordusu bulunamadı' USING ERRCODE='42501'; END IF;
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

CREATE OR REPLACE FUNCTION public.grup_ordulari(p_grup uuid)
RETURNS SETOF public.ordular LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT o.* FROM public.gruplar g
  JOIN public.grup_uyeleri viewer ON viewer.group_id=g.id AND viewer.user_id=auth.uid()
  JOIN public.profiller pr ON pr.id=viewer.user_id JOIN public.game_worlds w ON w.id=g.world_id
  JOIN public.kullanici_paketleri k ON k.user_id=g.owner_id JOIN public.uyelik_paketleri p ON p.code=k.plan_code
  JOIN public.ordular o ON (o.group_id,o.world_id)=(g.id,g.world_id)
  LEFT JOIN public.grup_uyeleri owner_membership ON owner_membership.group_id=g.id AND owner_membership.user_id=o.owner_id
  WHERE g.id=p_grup AND g.closed_at IS NULL AND p.group_limit>0 AND w.status='active' AND w.sync_enabled AND w.map_radius=200
    AND k.starts_at<=statement_timestamp() AND statement_timestamp()<k.expires_at
    AND ((o.owner_id=viewer.user_id AND owner_membership.user_id IS NOT NULL AND NOT public.grup_planlama_hakki(p_grup))
      OR (public.grup_planlama_hakki(p_grup) AND o.ekip_paylasimi AND NOT public.ekip_ordu_bos_mu(o.asker_verileri)
        AND (o.owner_id IS NULL OR owner_membership.user_id IS NOT NULL)))
  ORDER BY o.id DESC;
$$;

CREATE OR REPLACE FUNCTION public.grup_ordusu_sil(p_grup uuid,p_ordu_id bigint)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_deleted integer:=0;
BEGIN
  IF EXISTS(SELECT 1 FROM public.grup_ordularim(p_grup) o WHERE o.id=p_ordu_id AND o.owner_id=auth.uid()) THEN
    DELETE FROM public.ordular WHERE id=p_ordu_id AND group_id=p_grup AND owner_id=auth.uid();
    GET DIAGNOSTICS v_deleted=ROW_COUNT;
  ELSIF public.grup_planlama_hakki(p_grup) THEN
    DELETE FROM public.ordular WHERE id=p_ordu_id AND group_id=p_grup AND owner_id IS NULL;
    GET DIAGNOSTICS v_deleted=ROW_COUNT;
  END IF;
  IF v_deleted<>1 THEN RAISE EXCEPTION 'Silinebilir grup ordusu bulunamadı' USING ERRCODE='42501'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.grup_ordusu_durum_degistir(p_grup uuid,p_ordu_id bigint,p_durum text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
  IF p_durum IS NULL OR p_durum NOT IN ('Aktif','Pasif') THEN RAISE EXCEPTION 'Geçersiz ordu durumu' USING ERRCODE='22023'; END IF;
  IF NOT public.grup_planlama_hakki(p_grup) THEN RAISE EXCEPTION 'Grup planlama yetkisi gerekli' USING ERRCODE='42501'; END IF;
  UPDATE public.ordular o SET durum=p_durum WHERE o.id=p_ordu_id AND o.group_id=p_grup AND o.ekip_paylasimi
    AND NOT public.ekip_ordu_bos_mu(o.asker_verileri)
    AND (o.owner_id IS NULL OR EXISTS(SELECT 1 FROM public.grup_uyeleri u WHERE u.group_id=p_grup AND u.user_id=o.owner_id));
  IF NOT FOUND THEN RAISE EXCEPTION 'Paylaşılmış grup ordusu bulunamadı' USING ERRCODE='42501'; END IF;
END $$;

-- A null assignee is reserved for an unowned manager army; those tasks have no member inbox.
CREATE OR REPLACE FUNCTION public.grup_gorevi_olustur(p_grup uuid,p_uye uuid,p_gorev jsonb)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_world uuid; v_task public.operasyonlar%ROWTYPE; v_id bigint;
BEGIN
  SELECT world_id INTO v_world FROM public.gruplar WHERE id=p_grup AND closed_at IS NULL AND public.grup_planlama_hakki(p_grup) FOR SHARE;
  IF v_world IS NULL THEN RAISE EXCEPTION 'Grup planlama yetkisi gerekli' USING ERRCODE='42501'; END IF;
  IF p_uye IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.grup_uyeleri WHERE group_id=p_grup AND user_id=p_uye) THEN
    RAISE EXCEPTION 'Hedef grup üyesi olmalı' USING ERRCODE='22023';
  END IF;
  IF jsonb_typeof(p_gorev) IS DISTINCT FROM 'object' OR p_gorev-ARRAY['saldiran_oyuncu','saldiran_koordinat','hedef_oyuncu','hedef_koordinat',
    'saldiri_turu','asker_hizi','papuc','tilsim','sure','cikis_saati','varis_saati','saldiri_sayisi','turnuva_yeri','oyuncu_notu']<>'{}'::jsonb THEN
    RAISE EXCEPTION 'Geçersiz görev alanları' USING ERRCODE='22023';
  END IF;
  SELECT * INTO v_task FROM jsonb_populate_record(NULL::public.operasyonlar,p_gorev);
  IF v_task.varis_saati<v_task.cikis_saati OR coalesce(v_task.saldiri_sayisi,1)<1 THEN RAISE EXCEPTION 'Geçersiz görev zamanı veya saldırı sayısı' USING ERRCODE='22023'; END IF;
  INSERT INTO public.operasyonlar(group_id,world_id,owner_id,atanan_uye_id,saldiran_oyuncu,saldiran_koordinat,
    hedef_oyuncu,hedef_koordinat,saldiri_turu,asker_hizi,papuc,tilsim,sure,cikis_saati,varis_saati,saldiri_sayisi,turnuva_yeri,oyuncu_notu)
  VALUES(p_grup,v_world,auth.uid(),p_uye,v_task.saldiran_oyuncu,v_task.saldiran_koordinat,v_task.hedef_oyuncu,v_task.hedef_koordinat,
    v_task.saldiri_turu,v_task.asker_hizi,v_task.papuc,v_task.tilsim,v_task.sure,v_task.cikis_saati,v_task.varis_saati,
    coalesce(v_task.saldiri_sayisi,1),v_task.turnuva_yeri,v_task.oyuncu_notu) RETURNING id INTO v_id;
  RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.grup_gorevi_guncelle(p_grup uuid,p_gorev_id bigint,p_uye uuid,p_gorev jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_world uuid; v_task public.operasyonlar%ROWTYPE;
BEGIN
  SELECT world_id INTO v_world FROM public.gruplar WHERE id=p_grup AND closed_at IS NULL AND public.grup_planlama_hakki(p_grup) FOR SHARE;
  IF v_world IS NULL THEN RAISE EXCEPTION 'Group planning permission required' USING ERRCODE='42501'; END IF;
  IF p_uye IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.grup_uyeleri WHERE group_id=p_grup AND user_id=p_uye) THEN
    RAISE EXCEPTION 'Assignee must be a group member' USING ERRCODE='22023';
  END IF;
  IF jsonb_typeof(p_gorev) IS DISTINCT FROM 'object' OR p_gorev-ARRAY['saldiran_oyuncu','saldiran_koordinat','hedef_oyuncu','hedef_koordinat','saldiri_turu',
    'asker_hizi','papuc','tilsim','sure','cikis_saati','varis_saati','saldiri_sayisi','turnuva_yeri','oyuncu_notu']<>'{}'::jsonb THEN RAISE EXCEPTION 'Invalid task fields' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_task FROM jsonb_populate_record(NULL::public.operasyonlar,p_gorev);
  IF v_task.varis_saati<v_task.cikis_saati OR coalesce(v_task.saldiri_sayisi,1)<1 THEN RAISE EXCEPTION 'Invalid task timing or count' USING ERRCODE='22023'; END IF;
  UPDATE public.operasyonlar SET atanan_uye_id=p_uye,saldiran_oyuncu=v_task.saldiran_oyuncu,saldiran_koordinat=v_task.saldiran_koordinat,
    hedef_oyuncu=v_task.hedef_oyuncu,hedef_koordinat=v_task.hedef_koordinat,saldiri_turu=v_task.saldiri_turu,asker_hizi=v_task.asker_hizi,
    papuc=v_task.papuc,tilsim=v_task.tilsim,sure=v_task.sure,cikis_saati=v_task.cikis_saati,varis_saati=v_task.varis_saati,
    saldiri_sayisi=coalesce(v_task.saldiri_sayisi,1),turnuva_yeri=v_task.turnuva_yeri,oyuncu_notu=v_task.oyuncu_notu
  WHERE id=p_gorev_id AND group_id=p_grup AND world_id=v_world;
  IF NOT FOUND THEN RAISE EXCEPTION 'Task not found in this group' USING ERRCODE='42501'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.grup_gorevi_harita_dogrula()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_player integer; v_xy integer[]; v_snapshot uuid; v_player_name text;
BEGIN
  IF NEW.group_id IS NULL THEN RETURN NEW; END IF;
  IF TG_OP='UPDATE' AND OLD.atanan_uye_id IS NOT NULL AND NEW.atanan_uye_id IS NULL
     AND NOT EXISTS(SELECT 1 FROM public.grup_uyeleri WHERE group_id=OLD.group_id AND user_id=OLD.atanan_uye_id) THEN RETURN NEW; END IF;
  v_xy:=regexp_match(NEW.saldiran_koordinat,'\(?\s*(-?[0-9]+)\s*\|\s*(-?[0-9]+)\s*\)?');
  IF v_xy IS NULL THEN RAISE EXCEPTION 'Saldıran köy koordinatı geçersiz' USING ERRCODE='22023'; END IF;
  SELECT id INTO v_snapshot FROM public.map_snapshots WHERE world_id=NEW.world_id AND status='ready' ORDER BY snapshot_date DESC,fetched_at DESC LIMIT 1;
  IF NEW.atanan_uye_id IS NULL THEN
    IF NOT public.grup_planlama_hakki(NEW.group_id) THEN RAISE EXCEPTION 'Atamasız görev yalnızca planlayıcı tarafından oluşturulabilir' USING ERRCODE='42501'; END IF;
    SELECT v.player_id,v.player_name INTO v_player,v_player_name FROM public.map_villages v
    WHERE v.snapshot_id=v_snapshot AND v.x=v_xy[1]::integer AND v.y=v_xy[2]::integer;
    IF v_player IS NULL OR NOT EXISTS(SELECT 1 FROM public.ordular o WHERE o.group_id=NEW.group_id AND o.world_id=NEW.world_id
      AND o.owner_id IS NULL AND o.map_player_id=v_player AND o.x_koordinat=v_xy[1]::integer AND o.y_koordinat=v_xy[2]::integer
      AND o.ekip_paylasimi AND NOT public.ekip_ordu_bos_mu(o.asker_verileri)
      AND coalesce(o.ekip_yonetici_saldiri,o.ekip_uye_saldiri,o.ekip_auto_saldiri,false)) THEN
      RAISE EXCEPTION 'Atamasız görev yalnızca sahipsiz, paylaşılan bir yönetici ordusunu kullanabilir' USING ERRCODE='42501';
    END IF;
    NEW.saldiran_oyuncu:=v_player_name;
    RETURN NEW;
  END IF;
  SELECT player_id INTO v_player FROM public.grup_harita_oyuncu_baglantilari WHERE group_id=NEW.group_id AND user_id=NEW.atanan_uye_id;
  IF v_player IS NULL THEN RAISE EXCEPTION 'Atanan üyenin Travian hesabı eşleşmemiş' USING ERRCODE='42501'; END IF;
  SELECT player_name INTO v_player_name FROM public.map_villages WHERE snapshot_id=v_snapshot AND player_id=v_player AND x=v_xy[1]::integer AND y=v_xy[2]::integer;
  IF v_player_name IS NULL OR NOT EXISTS(SELECT 1 FROM public.ordular o WHERE o.group_id=NEW.group_id AND o.world_id=NEW.world_id
    AND o.owner_id=NEW.atanan_uye_id AND o.map_player_id=v_player AND o.x_koordinat=v_xy[1]::integer AND o.y_koordinat=v_xy[2]::integer
    AND o.ekip_paylasimi AND NOT public.ekip_ordu_bos_mu(o.asker_verileri)
    AND coalesce(o.ekip_yonetici_saldiri,o.ekip_uye_saldiri,o.ekip_auto_saldiri,false)) THEN
    RAISE EXCEPTION 'Saldırı köyü atanan üyenin paylaşılan saldırı ordularından olmalı' USING ERRCODE='42501';
  END IF;
  NEW.saldiran_oyuncu:=v_player_name;
  RETURN NEW;
END $$;

REVOKE ALL ON FUNCTION public.grup_ordusu_yonetici_kaydet(uuid,bigint,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_ordusu_yonetici_kaydet(uuid,bigint,jsonb) TO authenticated;
REVOKE ALL ON FUNCTION public.grup_ordusu_harita_dogrula(),public.grup_gorevi_harita_dogrula() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.grup_ordusu_sil(uuid,bigint),public.grup_ordusu_durum_degistir(uuid,bigint,text),
  public.grup_gorevi_olustur(uuid,uuid,jsonb),public.grup_gorevi_guncelle(uuid,bigint,uuid,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_ordusu_sil(uuid,bigint),public.grup_ordusu_durum_degistir(uuid,bigint,text),
  public.grup_gorevi_olustur(uuid,uuid,jsonb),public.grup_gorevi_guncelle(uuid,bigint,uuid,jsonb) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
