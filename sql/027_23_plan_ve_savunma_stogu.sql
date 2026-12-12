BEGIN;
SET LOCAL lock_timeout='5s';
ALTER TABLE public.operasyonlar ADD COLUMN plan_id uuid, ADD COLUMN plan_adi text, ADD COLUMN savunma_birlikleri jsonb;
CREATE INDEX operasyonlar_grup_plan_idx ON public.operasyonlar(group_id,plan_id) WHERE plan_id IS NOT NULL;
CREATE INDEX operasyonlar_savunma_kaynak_idx ON public.operasyonlar(group_id,saldiran_koordinat) WHERE saldiri_turu='Savunma';

-- Older clients record the quantity and unit name before the first note separator.
CREATE FUNCTION public.savunma_not_birlikleri(p_not text) RETURNS jsonb
LANGUAGE sql IMMUTABLE SET search_path='' AS $$
  SELECT coalesce(jsonb_object_agg(name,quantity),'{}'::jsonb)
  FROM (SELECT m[2] name,sum(replace(m[1],'.','')::numeric) quantity
    FROM regexp_split_to_table(split_part(p_not,' · ',1),',') part
    CROSS JOIN LATERAL regexp_match(trim(part),'^([0-9.]+)[[:space:]]+(.+)$') m
    GROUP BY m[2]) units
$$;

CREATE FUNCTION public.savunma_stok_dogrula() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE army public.ordular%rowtype; item record; reserved numeric; unit_id text;
BEGIN
  IF NEW.group_id IS NULL OR NEW.saldiri_turu IS DISTINCT FROM 'Savunma' THEN RETURN NEW; END IF;
  -- Serialize all batches for the same group, including multi-village batches.
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.group_id::text,27123));
  SELECT * INTO STRICT army FROM public.ordular a
  WHERE a.group_id=NEW.group_id AND a.world_id=NEW.world_id AND a.owner_id IS NOT DISTINCT FROM NEW.atanan_uye_id
    AND format('(%s|%s)',a.x_koordinat,a.y_koordinat)=regexp_replace(NEW.saldiran_koordinat,'[[:space:]]','','g')
    AND a.ekip_paylasimi AND a.durum='Aktif' FOR SHARE;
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
      INTO reserved FROM public.operasyonlar o WHERE o.group_id=NEW.group_id AND o.saldiri_turu='Savunma'
      AND regexp_replace(o.saldiran_koordinat,'[[:space:]]','','g')=format('(%s|%s)',army.x_koordinat,army.y_koordinat) AND o.id<>NEW.id;
    IF item.value::numeric+reserved>coalesce((army.asker_verileri->>item.key)::numeric,(army.asker_verileri->>unit_id)::numeric,0) THEN
      RAISE EXCEPTION '% için yeterli serbest asker yok. Planı ve kullanılabilir mevcudu yenileyin.',item.key;
    END IF;
  END LOOP;
  RETURN NEW;
END $$;
CREATE TRIGGER savunma_stok BEFORE INSERT OR UPDATE OF saldiri_turu,saldiran_koordinat,oyuncu_notu ON public.operasyonlar
FOR EACH ROW EXECUTE FUNCTION public.savunma_stok_dogrula();

CREATE FUNCTION public.grup_plani_kaydet(p_grup uuid,p_ad text,p_gorevler jsonb) RETURNS bigint[]
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE ids bigint[]; batch uuid:=gen_random_uuid();
BEGIN
  IF length(trim(p_ad)) NOT BETWEEN 1 AND 80 OR p_ad IS NULL THEN RAISE EXCEPTION 'Plan adı 1–80 karakter olmalı'; END IF;
  ids:=public.grup_gorevleri_olustur(p_grup,p_gorevler);
  UPDATE public.operasyonlar SET plan_id=batch,plan_adi=trim(p_ad) WHERE group_id=p_grup AND id=ANY(ids);
  RETURN ids;
END $$;
CREATE FUNCTION public.grup_plani_iptal(p_grup uuid,p_plan uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE task bigint;
BEGIN
  IF NOT public.grup_planlama_hakki(p_grup) THEN RAISE EXCEPTION 'Planlama yetkisi gerekli' USING ERRCODE='42501'; END IF;
  FOR task IN SELECT id FROM public.operasyonlar WHERE group_id=p_grup AND plan_id=p_plan ORDER BY id FOR UPDATE LOOP
    PERFORM public.grup_gorevi_sil(p_grup,task);
  END LOOP;
END $$;
REVOKE ALL ON FUNCTION public.savunma_not_birlikleri(text),public.savunma_stok_dogrula(),public.grup_plani_kaydet(uuid,text,jsonb),public.grup_plani_iptal(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.grup_plani_kaydet(uuid,text,jsonb),public.grup_plani_iptal(uuid,uuid) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
