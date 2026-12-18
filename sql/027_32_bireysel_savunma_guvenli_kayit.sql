BEGIN;
SET LOCAL lock_timeout='5s';
CREATE FUNCTION public.bireysel_savunma_stok_dogrula() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE army public.ordular%rowtype; item record; reserved numeric; unit_id text;
BEGIN
  IF NEW.group_id IS NOT NULL OR NEW.saldiri_turu IS DISTINCT FROM 'Savunma' THEN RETURN NEW; END IF;
  -- Serialize all batches for the same group, including multi-village batches.
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.owner_id::text || '/' || NEW.world_id::text,27131));
  SELECT * INTO STRICT army FROM public.ordular a
  WHERE a.group_id IS NULL AND a.world_id=NEW.world_id AND a.owner_id=NEW.owner_id
    AND format('(%s|%s)',a.x_koordinat,a.y_koordinat)=regexp_replace(NEW.saldiran_koordinat,'[[:space:]]','','g')
    AND a.durum='Aktif' ORDER BY a.son_guncelleme DESC NULLS LAST LIMIT 1 FOR SHARE;
  NEW.savunma_birlikleri:=public.savunma_not_birlikleri(NEW.oyuncu_notu);
  IF NEW.savunma_birlikleri='{}'::jsonb THEN RAISE EXCEPTION 'Gönderilecek birlik ve adet gerekli'; END IF;
  FOR item IN SELECT * FROM jsonb_each_text(NEW.savunma_birlikleri) LOOP
    SELECT id INTO unit_id FROM (VALUES
      ('Roma', 'Lejyoner', 'romans-0'),
      ('Roma', 'Pretoryan', 'romans-1'),
      ('Roma', 'Emperyan', 'romans-2'),
      ('Roma', 'Equites Imperatoris', 'romans-4'),
      ('Roma', 'Equites Caesaris', 'romans-5'),
      ('Cermen', 'Tokmak Sallayan', 'teutons-0'),
      ('Cermen', 'Mızrakçı', 'teutons-1'),
      ('Cermen', 'Balta Sallayan', 'teutons-2'),
      ('Cermen', 'Paladin', 'teutons-4'),
      ('Cermen', 'Toyton', 'teutons-5'),
      ('Galya', 'Phalanx', 'gauls-0'),
      ('Galya', 'Kılıçlı', 'gauls-1'),
      ('Galya', 'Toytatın Şimşeği', 'gauls-3'),
      ('Galya', 'Druyid', 'gauls-4'),
      ('Galya', 'Heduan', 'gauls-5'),
      ('Mısır', 'Köle Milis', 'egyptians-0'),
      ('Mısır', 'Kül Bekçisi', 'egyptians-1'),
      ('Mısır', 'Kopeş Savaşçısı', 'egyptians-2'),
      ('Mısır', 'Anhur Bekçisi', 'egyptians-4'),
      ('Mısır', 'Savaş Arabalı Reşef', 'egyptians-5'),
      ('Hun', 'Paralı Asker', 'huns-0'),
      ('Hun', 'Okçu', 'huns-1'),
      ('Hun', 'Bozkır Atlısı', 'huns-3'),
      ('Hun', 'Nişancı', 'huns-4'),
      ('Hun', 'Akasir Atlısı', 'huns-5')
    ) catalog(tribe,name,id) WHERE tribe=army.irk AND name=item.key;
    IF unit_id IS NULL OR item.value::numeric<=0 THEN RAISE EXCEPTION 'Geçersiz savunma birliği'; END IF;
    SELECT coalesce(sum((coalesce(o.savunma_birlikleri,public.savunma_not_birlikleri(o.oyuncu_notu))->>item.key)::numeric),0)
      INTO reserved FROM public.operasyonlar o WHERE o.group_id IS NULL AND o.world_id=NEW.world_id AND o.owner_id=NEW.owner_id AND o.saldiri_turu='Savunma'
      AND regexp_replace(o.saldiran_koordinat,'[[:space:]]','','g')=format('(%s|%s)',army.x_koordinat,army.y_koordinat) AND o.id IS DISTINCT FROM NEW.id;
    IF item.value::numeric+reserved>coalesce((army.asker_verileri->>item.key)::numeric,(army.asker_verileri->>unit_id)::numeric,(army.asker_verileri->>(CASE item.key WHEN 'Toytatın Şimşeği' THEN 'Toytat' WHEN 'Equites Imperatoris' THEN 'İmparator' WHEN 'Equites Caesaris' THEN 'Sezar' WHEN 'Kopeş Savaşçısı' THEN 'Khopesh' WHEN 'Savaş Arabalı Reşef' THEN 'Resheph' WHEN 'Bozkır Atlısı' THEN 'Bozkır' WHEN 'Balta Sallayan' THEN 'Balta' WHEN 'Tokmak Sallayan' THEN 'Tokmak' ELSE item.key END))::numeric,0) THEN
      RAISE EXCEPTION '% için yeterli serbest asker yok. Planı ve kullanılabilir mevcudu yenileyin.',item.key;
    END IF;
  END LOOP;
  IF NEW.oyuncu_notu ~* '(^| · )Kahraman:[[:space:]]*Var( · |$)' AND EXISTS (
    SELECT 1 FROM public.operasyonlar o WHERE o.owner_id=NEW.owner_id AND o.world_id=NEW.world_id AND o.group_id IS NULL AND o.saldiri_turu='Savunma'
      AND lower(trim(o.saldiran_oyuncu))=lower(trim(NEW.saldiran_oyuncu)) AND o.id IS DISTINCT FROM NEW.id
      AND (o.varis_saati IS NULL OR o.varis_saati>statement_timestamp())
      AND o.oyuncu_notu ~* '(^| · )Kahraman:[[:space:]]*Var( · |$)'
  ) THEN RAISE EXCEPTION 'Bu oyuncunun kahramanı varış zamanı gelmemiş başka bir görevde kullanılıyor.'; END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER bireysel_savunma_stok BEFORE INSERT OR UPDATE OF saldiri_turu,saldiran_koordinat,oyuncu_notu ON public.operasyonlar FOR EACH ROW EXECUTE FUNCTION public.bireysel_savunma_stok_dogrula();
CREATE FUNCTION public.bireysel_savunma_kaydet(p_world uuid,p_ad text,p_gorevler jsonb) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE task jsonb; r public.operasyonlar%rowtype; batch uuid:=gen_random_uuid(); n integer:=0;
BEGIN
  IF auth.uid() IS NULL OR NOT public.kisisel_pro_aktif() THEN RAISE EXCEPTION 'Oturum ve aktif üyelik gerekli' USING ERRCODE='42501'; END IF;
  IF p_world IS NULL OR length(trim(p_ad)) NOT BETWEEN 1 AND 100 OR jsonb_typeof(p_gorevler)<>'array' OR jsonb_array_length(p_gorevler) NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'Geçersiz savunma planı'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text || '/' || p_world::text,27131));
  FOR task IN SELECT value FROM jsonb_array_elements(p_gorevler) LOOP
    r:=jsonb_populate_record(NULL::public.operasyonlar,task);
    IF r.saldiri_turu IS DISTINCT FROM 'Savunma' OR r.cikis_saati<=statement_timestamp() OR r.varis_saati<=r.cikis_saati THEN RAISE EXCEPTION 'Geçersiz görev veya çıkış zamanı'; END IF;
    INSERT INTO public.operasyonlar (world_id,owner_id,group_id,plan_id,plan_adi,saldiran_oyuncu,saldiran_koordinat,hedef_oyuncu,hedef_koordinat,saldiri_turu,asker_hizi,papuc,tilsim,turnuva_yeri,saldiri_sayisi,sure,cikis_saati,varis_saati,oyuncu_notu)
    VALUES (p_world,auth.uid(),NULL,batch,trim(p_ad),r.saldiran_oyuncu,r.saldiran_koordinat,r.hedef_oyuncu,r.hedef_koordinat,'Savunma',r.asker_hizi,r.papuc,r.tilsim,r.turnuva_yeri,r.saldiri_sayisi,r.sure,r.cikis_saati,r.varis_saati,r.oyuncu_notu);
    n:=n+1;
  END LOOP;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.bireysel_savunma_stok_dogrula(),public.bireysel_savunma_kaydet(uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.bireysel_savunma_kaydet(uuid,text,jsonb) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
