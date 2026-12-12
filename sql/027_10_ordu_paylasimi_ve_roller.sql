BEGIN;
SET LOCAL lock_timeout='5s';

-- Per-village planner sharing and persistent member/manager role overrides.
ALTER TABLE public.ordular
  ADD COLUMN IF NOT EXISTS ekip_paylasimi boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS ekip_auto_saldiri boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS ekip_auto_savunma boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS ekip_uye_saldiri boolean,
  ADD COLUMN IF NOT EXISTS ekip_uye_savunma boolean,
  ADD COLUMN IF NOT EXISTS ekip_yonetici_saldiri boolean,
  ADD COLUMN IF NOT EXISTS ekip_yonetici_savunma boolean;

-- Private reference data copied from the portal's versioned T4.6 troop model.
CREATE TABLE IF NOT EXISTS public.ekip_ordu_birim_istatistikleri (
  irk text NOT NULL,
  birim_adi text NOT NULL,
  anahtarlar text[] NOT NULL,
  birim_turu text NOT NULL CHECK (birim_turu IN ('infantry','cavalry','scout','ram','catapult','chief','settler')),
  saldiri integer NOT NULL CHECK (saldiri>=0),
  savunma_yaya integer NOT NULL CHECK (savunma_yaya>=0),
  savunma_atli integer NOT NULL CHECK (savunma_atli>=0),
  PRIMARY KEY (irk,birim_adi)
);
ALTER TABLE public.ekip_ordu_birim_istatistikleri ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ekip_ordu_birim_istatistikleri FROM PUBLIC,anon,authenticated;
INSERT INTO public.ekip_ordu_birim_istatistikleri(irk,birim_adi,anahtarlar,birim_turu,saldiri,savunma_yaya,savunma_atli) VALUES
('Roma','Lejyoner',ARRAY['Lejyoner'],'infantry',40,35,50),
('Roma','Pretoryan',ARRAY['Pretoryan'],'infantry',30,65,35),
('Roma','Emperyan',ARRAY['Emperyan'],'infantry',70,40,25),
('Roma','Equites Legati',ARRAY['Equites Legati','Casus'],'scout',0,20,10),
('Roma','Equites Imperatoris',ARRAY['Equites Imperatoris','İmparator'],'cavalry',120,65,50),
('Roma','Equites Caesaris',ARRAY['Equites Caesaris','Sezar'],'cavalry',180,80,105),
('Roma','Koçbaşı',ARRAY['Koçbaşı','Koç','_koc'],'ram',60,30,75),
('Roma','Ateş Mancınığı',ARRAY['Ateş Mancınığı','Mancınık','Trebüşe','_manco'],'catapult',75,60,10),
('Roma','Senatör',ARRAY['Senatör','Reis','Kabile Reisi','_reis'],'chief',50,40,30),
('Roma','Göçmen',ARRAY['Göçmen'],'settler',0,80,80),
('Cermen','Tokmak Sallayan',ARRAY['Tokmak Sallayan','Tokmak'],'infantry',40,20,5),
('Cermen','Mızrakçı',ARRAY['Mızrakçı'],'infantry',10,35,60),
('Cermen','Balta Sallayan',ARRAY['Balta Sallayan','Balta'],'infantry',60,30,30),
('Cermen','Casus',ARRAY['Casus'],'scout',0,10,5),
('Cermen','Paladin',ARRAY['Paladin'],'cavalry',55,100,40),
('Cermen','Toyton',ARRAY['Toyton'],'cavalry',150,50,75),
('Cermen','Koçbaşı',ARRAY['Koçbaşı','Koç','_koc'],'ram',65,30,80),
('Cermen','Mancınık',ARRAY['Mancınık','Trebüşe','Ateş Mancınığı','Taş Mancınığı','_manco'],'catapult',50,60,10),
('Cermen','Reis',ARRAY['Reis','Senatör','Kabile Reisi','_reis'],'chief',40,60,40),
('Cermen','Göçmen',ARRAY['Göçmen'],'settler',10,80,80),
('Galya','Phalanx',ARRAY['Phalanx'],'infantry',15,40,50),
('Galya','Kılıçlı',ARRAY['Kılıçlı'],'infantry',65,35,20),
('Galya','Casus',ARRAY['Casus'],'scout',0,20,10),
('Galya','Toytatın Şimşeği',ARRAY['Toytatın Şimşeği','Toytat'],'cavalry',100,25,40),
('Galya','Druyid',ARRAY['Druyid'],'cavalry',45,115,55),
('Galya','Heduan',ARRAY['Heduan'],'cavalry',140,60,165),
('Galya','Koçbaşı',ARRAY['Koçbaşı','Koç','_koc'],'ram',50,30,105),
('Galya','Mancınık',ARRAY['Mancınık','Trebüşe','Ateş Mancınığı','Taş Mancınığı','_manco'],'catapult',70,45,10),
('Galya','Kabile Reisi',ARRAY['Kabile Reisi','Reis','Senatör','_reis'],'chief',40,50,50),
('Galya','Göçmen',ARRAY['Göçmen'],'settler',0,80,80),
('Hun','Paralı Asker',ARRAY['Paralı Asker'],'infantry',35,40,30),
('Hun','Okçu',ARRAY['Okçu'],'infantry',50,30,10),
('Hun','Gözcü',ARRAY['Gözcü','Casus'],'scout',0,20,10),
('Hun','Bozkır Atlısı',ARRAY['Bozkır Atlısı','Bozkır'],'cavalry',120,30,15),
('Hun','Nişancı',ARRAY['Nişancı'],'cavalry',110,80,70),
('Hun','Akasir Atlısı',ARRAY['Akasir Atlısı'],'cavalry',180,60,40),
('Hun','Koçbaşı',ARRAY['Koçbaşı','Koç','_koc'],'ram',65,30,90),
('Hun','Mancınık',ARRAY['Mancınık','Trebüşe','Ateş Mancınığı','Taş Mancınığı','_manco'],'catapult',45,55,10),
('Hun','Logades',ARRAY['Logades','Reis','Senatör','_reis'],'chief',50,40,30),
('Hun','Göçmen',ARRAY['Göçmen'],'settler',0,80,80),
('Mısır','Köle Milis',ARRAY['Köle Milis'],'infantry',10,30,20),
('Mısır','Kül Bekçisi',ARRAY['Kül Bekçisi'],'infantry',30,55,40),
('Mısır','Kopeş Savaşçısı',ARRAY['Kopeş Savaşçısı','Kopeş','Khopesh'],'infantry',65,50,20),
('Mısır','Sopdu Kâşifi',ARRAY['Sopdu Kâşifi','Casus'],'scout',0,20,10),
('Mısır','Anhur Bekçisi',ARRAY['Anhur Bekçisi'],'cavalry',50,110,50),
('Mısır','Savaş Arabalı Reşef',ARRAY['Savaş Arabalı Reşef','Reşef','Resheph'],'cavalry',110,120,150),
('Mısır','Koçbaşı',ARRAY['Koçbaşı','Koç','_koc'],'ram',55,30,95),
('Mısır','Taş Mancınığı',ARRAY['Taş Mancınığı','Mancınık','Trebüşe','Ateş Mancınığı','_manco'],'catapult',65,55,10),
('Mısır','Eyalet Başkanı',ARRAY['Eyalet Başkanı','Reis','Senatör','_reis'],'chief',40,50,50),
('Mısır','Göçmen',ARRAY['Göçmen'],'settler',0,80,80)
ON CONFLICT(irk,birim_adi) DO UPDATE SET anahtarlar=EXCLUDED.anahtarlar,birim_turu=EXCLUDED.birim_turu,
  saldiri=EXCLUDED.saldiri,savunma_yaya=EXCLUDED.savunma_yaya,savunma_atli=EXCLUDED.savunma_atli;

CREATE OR REPLACE FUNCTION public.ekip_ordu_bos_mu(p_asker jsonb)
RETURNS boolean LANGUAGE sql IMMUTABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM jsonb_each_text(coalesce(p_asker,'{}'::jsonb)) e
    WHERE e.key NOT IN ('_birlik','_kp') AND e.value ~ '^[0-9]+$' AND e.value::numeric>0
  );
$$;

CREATE OR REPLACE FUNCTION public.ekip_ordu_otomatik_rol(p_irk text,p_asker jsonb)
RETURNS TABLE(saldiri boolean,savunma boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE v_atk numeric:=0; v_di numeric:=0; v_dc numeric:=0; v_def numeric:=0;
BEGIN
  SELECT coalesce(sum(u.adet*s.saldiri),0),coalesce(sum(u.adet*s.savunma_yaya),0),coalesce(sum(u.adet*s.savunma_atli),0)
  INTO v_atk,v_di,v_dc
  FROM public.ekip_ordu_birim_istatistikleri s
  CROSS JOIN LATERAL (
    SELECT e.value::numeric AS adet FROM unnest(s.anahtarlar) WITH ORDINALITY k(anahtar,sira)
    JOIN jsonb_each_text(coalesce(p_asker,'{}'::jsonb)) e ON e.key=k.anahtar
    WHERE e.value ~ '^[0-9]+$' ORDER BY k.sira LIMIT 1
  ) u
  WHERE s.irk=p_irk AND s.birim_turu NOT IN ('scout','settler');
  v_def:=(v_di+v_dc)/2;
  RETURN QUERY SELECT (v_atk>0 AND v_atk>=v_def),(v_def>0 AND v_def>=v_atk);
END $$;

UPDATE public.ordular o SET
  ekip_auto_saldiri=(SELECT r.saldiri FROM public.ekip_ordu_otomatik_rol(o.irk,o.asker_verileri) r),
  ekip_auto_savunma=(SELECT r.savunma FROM public.ekip_ordu_otomatik_rol(o.irk,o.asker_verileri) r)
WHERE o.group_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.grup_ordusu_kaydet(p_grup uuid,p_ordu_id bigint,p_ordu jsonb)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_user uuid:=auth.uid(); v_world uuid; v_ordu public.ordular%ROWTYPE; v_id bigint; v_auto record;
BEGIN
  SELECT g.world_id INTO v_world FROM public.gruplar g
  JOIN public.grup_uyeleri u ON u.group_id=g.id AND u.user_id=v_user
  JOIN public.profiller pr ON pr.id=u.user_id JOIN public.game_worlds w ON w.id=g.world_id
  JOIN public.kullanici_paketleri k ON k.user_id=g.owner_id JOIN public.uyelik_paketleri p ON p.code=k.plan_code
  WHERE g.id=p_grup AND g.closed_at IS NULL AND p.group_limit>0 AND w.status='active' AND w.sync_enabled AND w.map_radius=200
    AND k.starts_at<=statement_timestamp() AND statement_timestamp()<k.expires_at FOR SHARE OF g,u,pr,w,k,p;
  IF NOT FOUND THEN RAISE EXCEPTION 'Aktif grup üyeliği gerekli' USING ERRCODE='42501'; END IF;
  IF jsonb_typeof(p_ordu) IS DISTINCT FROM 'object' OR p_ordu-ARRAY['kullanici_adi','koy_adi','x_koordinat','y_koordinat','irk','turnuva_yeri','guc_puani','asker_verileri','durum']<>'{}'::jsonb THEN
    RAISE EXCEPTION 'Geçersiz ordu alanları' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_ordu FROM jsonb_populate_record(NULL::public.ordular,p_ordu);
  IF coalesce(btrim(v_ordu.kullanici_adi),'')='' OR coalesce(btrim(v_ordu.koy_adi),'')='' OR coalesce(btrim(v_ordu.irk),'')=''
    OR v_ordu.x_koordinat IS NULL OR v_ordu.y_koordinat IS NULL OR v_ordu.x_koordinat NOT BETWEEN -200 AND 200
    OR v_ordu.y_koordinat NOT BETWEEN -200 AND 200 OR jsonb_typeof(v_ordu.asker_verileri) IS DISTINCT FROM 'object' THEN
    RAISE EXCEPTION 'Geçersiz ordu bilgileri' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_auto FROM public.ekip_ordu_otomatik_rol(v_ordu.irk,v_ordu.asker_verileri);
  IF p_ordu_id IS NULL THEN
    INSERT INTO public.ordular(group_id,world_id,owner_id,kullanici_adi,koy_adi,x_koordinat,y_koordinat,irk,turnuva_yeri,guc_puani,asker_verileri,durum,ekip_auto_saldiri,ekip_auto_savunma)
    VALUES(p_grup,v_world,v_user,v_ordu.kullanici_adi,v_ordu.koy_adi,v_ordu.x_koordinat,v_ordu.y_koordinat,v_ordu.irk,
      coalesce(v_ordu.turnuva_yeri,0),coalesce(v_ordu.guc_puani,0),v_ordu.asker_verileri,coalesce(v_ordu.durum,'Aktif'),v_auto.saldiri,v_auto.savunma)
    RETURNING id INTO v_id;
  ELSE
    UPDATE public.ordular o SET kullanici_adi=v_ordu.kullanici_adi,koy_adi=v_ordu.koy_adi,x_koordinat=v_ordu.x_koordinat,y_koordinat=v_ordu.y_koordinat,
      irk=v_ordu.irk,turnuva_yeri=coalesce(v_ordu.turnuva_yeri,o.turnuva_yeri),guc_puani=coalesce(v_ordu.guc_puani,o.guc_puani),
      asker_verileri=v_ordu.asker_verileri,durum=coalesce(v_ordu.durum,o.durum),son_guncelleme=statement_timestamp(),
      ekip_auto_saldiri=v_auto.saldiri,ekip_auto_savunma=v_auto.savunma
    WHERE o.id=p_ordu_id AND o.group_id=p_grup AND o.world_id=v_world AND o.owner_id=v_user RETURNING o.id INTO v_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'Kendi grup ordunuzu seçin' USING ERRCODE='42501'; END IF;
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
  JOIN public.grup_uyeleri owner_membership ON owner_membership.group_id=g.id AND owner_membership.user_id=o.owner_id
  WHERE g.id=p_grup AND g.closed_at IS NULL AND p.group_limit>0 AND w.status='active' AND w.sync_enabled AND w.map_radius=200
    AND k.starts_at<=statement_timestamp() AND statement_timestamp()<k.expires_at
    AND ((o.owner_id=viewer.user_id AND NOT public.grup_planlama_hakki(p_grup))
      OR (public.grup_planlama_hakki(p_grup) AND o.ekip_paylasimi AND NOT public.ekip_ordu_bos_mu(o.asker_verileri)))
  ORDER BY o.id DESC;
$$;

-- Members need their complete village roster even if they also hold planner rights.
CREATE OR REPLACE FUNCTION public.grup_ordularim(p_grup uuid)
RETURNS SETOF public.ordular LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT o.* FROM public.gruplar g
  JOIN public.grup_uyeleri viewer ON viewer.group_id=g.id AND viewer.user_id=auth.uid()
  JOIN public.profiller pr ON pr.id=viewer.user_id JOIN public.game_worlds w ON w.id=g.world_id
  JOIN public.kullanici_paketleri k ON k.user_id=g.owner_id JOIN public.uyelik_paketleri p ON p.code=k.plan_code
  JOIN public.ordular o ON (o.group_id,o.world_id)=(g.id,g.world_id) AND o.owner_id=viewer.user_id
  WHERE g.id=p_grup AND g.closed_at IS NULL AND p.group_limit>0 AND w.status='active' AND w.sync_enabled AND w.map_radius=200
    AND k.starts_at<=statement_timestamp() AND statement_timestamp()<k.expires_at
  ORDER BY o.id DESC;
$$;

CREATE OR REPLACE FUNCTION public.grup_ordusu_sil(p_grup uuid,p_ordu_id bigint)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
  IF NOT EXISTS(SELECT 1 FROM public.grup_ordularim(p_grup) o WHERE o.id=p_ordu_id) THEN
    RAISE EXCEPTION 'Yalnızca kendi grup ordunuzu silebilirsiniz' USING ERRCODE='42501'; END IF;
  DELETE FROM public.ordular WHERE id=p_ordu_id AND group_id=p_grup AND owner_id=auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Grup ordusu bulunamadı' USING ERRCODE='42501'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.grup_ordusu_paylasim_degistir(p_grup uuid,p_ordu_id bigint,p_paylas boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
  IF NOT EXISTS(SELECT 1 FROM public.grup_ordularim(p_grup) o WHERE o.id=p_ordu_id) THEN
    RAISE EXCEPTION 'Yalnızca kendi grup ordunuzu paylaşabilirsiniz' USING ERRCODE='42501'; END IF;
  UPDATE public.ordular SET ekip_paylasimi=p_paylas
  WHERE id=p_ordu_id AND group_id=p_grup AND owner_id=auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Grup ordusu bulunamadı' USING ERRCODE='42501'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.grup_ordusu_rol_uye(p_grup uuid,p_ordu_id bigint,p_saldiri boolean,p_savunma boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
  IF NOT EXISTS(SELECT 1 FROM public.grup_ordularim(p_grup) o WHERE o.id=p_ordu_id) THEN
    RAISE EXCEPTION 'Yalnızca kendi grup ordunuzun rolünü değiştirebilirsiniz' USING ERRCODE='42501'; END IF;
  UPDATE public.ordular SET ekip_uye_saldiri=p_saldiri,ekip_uye_savunma=p_savunma
  WHERE id=p_ordu_id AND group_id=p_grup AND owner_id=auth.uid();
END $$;

CREATE OR REPLACE FUNCTION public.grup_ordusu_rol_yonetici(p_grup uuid,p_ordu_id bigint,p_saldiri boolean,p_savunma boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
  IF NOT public.grup_planlama_hakki(p_grup) OR NOT EXISTS(
    SELECT 1 FROM public.grup_ordulari(p_grup) o WHERE o.id=p_ordu_id AND o.ekip_paylasimi AND NOT public.ekip_ordu_bos_mu(o.asker_verileri)) THEN
    RAISE EXCEPTION 'Paylaşılmış ordu için grup planlama yetkisi gerekli' USING ERRCODE='42501'; END IF;
  UPDATE public.ordular SET ekip_yonetici_saldiri=p_saldiri,ekip_yonetici_savunma=p_savunma
  WHERE id=p_ordu_id AND group_id=p_grup;
  IF NOT FOUND THEN RAISE EXCEPTION 'Grup ordusu bulunamadı' USING ERRCODE='42501'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.grup_gorevi_harita_dogrula()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_player integer; v_xy integer[]; v_snapshot uuid; v_player_name text;
BEGIN
  IF NEW.group_id IS NULL THEN RETURN NEW; END IF;
  IF TG_OP='UPDATE' AND OLD.atanan_uye_id IS NOT NULL AND NEW.atanan_uye_id IS NULL THEN RETURN NEW; END IF;
  v_xy:=regexp_match(NEW.saldiran_koordinat,'\(?\s*(-?[0-9]+)\s*\|\s*(-?[0-9]+)\s*\)?');
  IF v_xy IS NULL OR NEW.atanan_uye_id IS NULL THEN RAISE EXCEPTION 'Görev atanmış üyeye ait harita köyü kullanmalı' USING ERRCODE='22023'; END IF;
  SELECT player_id INTO v_player FROM public.grup_harita_oyuncu_baglantilari WHERE group_id=NEW.group_id AND user_id=NEW.atanan_uye_id;
  IF v_player IS NULL THEN RAISE EXCEPTION 'Atanan üyenin Travian hesabı eşleşmemiş' USING ERRCODE='42501'; END IF;
  SELECT id INTO v_snapshot FROM public.map_snapshots WHERE world_id=NEW.world_id AND status='ready' ORDER BY snapshot_date DESC,fetched_at DESC LIMIT 1;
  SELECT player_name INTO v_player_name FROM public.map_villages WHERE snapshot_id=v_snapshot AND player_id=v_player AND x=v_xy[1]::integer AND y=v_xy[2]::integer;
  IF v_player_name IS NULL OR NOT EXISTS(
    SELECT 1 FROM public.ordular o WHERE o.group_id=NEW.group_id AND o.world_id=NEW.world_id AND o.owner_id=NEW.atanan_uye_id
      AND o.map_player_id=v_player AND o.x_koordinat=v_xy[1]::integer AND o.y_koordinat=v_xy[2]::integer
      AND o.ekip_paylasimi AND NOT public.ekip_ordu_bos_mu(o.asker_verileri)
      AND coalesce(o.ekip_yonetici_saldiri,o.ekip_uye_saldiri,o.ekip_auto_saldiri,false)) THEN
    RAISE EXCEPTION 'Saldırı köyü atanan üyenin paylaşılan saldırı ordularından olmalı' USING ERRCODE='42501'; END IF;
  NEW.saldiran_oyuncu:=v_player_name;
  RETURN NEW;
END $$;

REVOKE ALL ON FUNCTION public.ekip_ordu_bos_mu(jsonb),public.ekip_ordu_otomatik_rol(text,jsonb),
  public.grup_ordusu_paylasim_degistir(uuid,bigint,boolean),public.grup_ordusu_rol_uye(uuid,bigint,boolean,boolean),
  public.grup_ordusu_rol_yonetici(uuid,bigint,boolean,boolean),public.grup_ordularim(uuid),public.grup_gorevi_harita_dogrula() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_ordusu_paylasim_degistir(uuid,bigint,boolean),
  public.grup_ordusu_rol_uye(uuid,bigint,boolean,boolean),public.grup_ordusu_rol_yonetici(uuid,bigint,boolean,boolean),
  public.grup_ordularim(uuid) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
