BEGIN;
SET LOCAL lock_timeout='5s';
DO $$
DECLARE a uuid; m uuid; tab text; occupied boolean;
BEGIN
  SELECT id INTO STRICT a FROM public.profiller WHERE rol='admin';
  SELECT p.id INTO STRICT m FROM public.profiller p JOIN auth.users u ON u.id=p.id
    WHERE p.rol='oyuncu' AND u.email='testuye@ahirtools.com';
  PERFORM set_config('ahir.admin',a::text,true);
  PERFORM set_config('ahir.member',m::text,true);
  FOREACH tab IN ARRAY ARRAY['ordular','rakipler','operasyonlar','oyuncu_notlari'] LOOP
    IF EXISTS (SELECT FROM pg_class WHERE oid=format('public.%I',tab)::regclass AND NOT relrowsecurity)
    THEN RAISE EXCEPTION 'RLS kapalı'; END IF;
    EXECUTE format('SELECT EXISTS(SELECT FROM public.%I WHERE id IN (-900041,-900042))',tab) INTO occupied;
    IF occupied THEN RAISE EXCEPTION 'Fixture çakışması: %',tab; END IF;
    IF (SELECT count(*) FROM public.ordu_gecmisi WHERE army_id IN (-900041,-900042))>0
    THEN RAISE EXCEPTION 'Geçmiş fixture çakışması'; END IF;
  END LOOP;
  INSERT INTO public.kullanici_paketleri(user_id,plan_code,source,starts_at,expires_at)
  SELECT id,plan,'test',now()-interval '1 hour',now()+interval '1 hour'
  FROM (VALUES (a,'team_pro'),(m,'pro')) v(id,plan)
  ON CONFLICT(user_id) DO UPDATE SET plan_code=excluded.plan_code,starts_at=excluded.starts_at,expires_at=excluded.expires_at;
END $$;
SET LOCAL ROLE authenticated;
DO $$
DECLARE actor text; uid uuid; rid bigint; world uuid:='6e00bf4f-3c9a-47da-bda8-dd17646a942f';
BEGIN
  FOREACH actor IN ARRAY ARRAY['admin','member'] LOOP
    uid:=current_setting('ahir.'||actor)::uuid;
    rid:=CASE actor WHEN 'admin' THEN -900041 ELSE -900042 END;
    PERFORM set_config('request.jwt.claim.sub',uid::text,true);
    IF NOT public.kisisel_pro_aktif() THEN RAISE EXCEPTION 'Paket bekleniyordu'; END IF;
    INSERT INTO public.ordular(id,world_id,kullanici_adi,koy_adi,x_koordinat,y_koordinat,irk,asker_verileri)
      VALUES(rid,world,'26.4','Test',10,10,'Cermen','{}');
    INSERT INTO public.rakipler(id,world_id,oyuncu_adi,koy_adi,x_koordinat,y_koordinat)
      VALUES(rid,world,'26.4','Test',10,10);
    INSERT INTO public.operasyonlar(id,world_id,saldiran_oyuncu,saldiran_koordinat,hedef_oyuncu,hedef_koordinat,saldiri_turu,asker_hizi,sure,cikis_saati,varis_saati)
      VALUES(rid,world,'26.4','10|10','Test','11|11','Test','1','1',now(),now());
    INSERT INTO public.oyuncu_notlari(id,world_id,player_name,note_text) OVERRIDING SYSTEM VALUE VALUES(rid,world,'26.4','Test');
  END LOOP;
END $$;
DO $$
DECLARE actor text; own_id bigint; other_id bigint; tab text; col text; n bigint;
BEGIN
  FOREACH actor IN ARRAY ARRAY['admin','member'] LOOP
    PERFORM set_config('request.jwt.claim.sub',current_setting('ahir.'||actor),true);
    own_id:=CASE actor WHEN 'admin' THEN -900041 ELSE -900042 END;
    other_id:=CASE actor WHEN 'admin' THEN -900042 ELSE -900041 END;
    FOREACH tab IN ARRAY ARRAY['ordular','rakipler','operasyonlar','oyuncu_notlari','ordu_gecmisi'] LOOP
      col:=CASE tab WHEN 'ordu_gecmisi' THEN 'army_id' ELSE 'id' END;
      EXECUTE format('SELECT count(*) FROM public.%I WHERE %I=$1',tab,col) INTO n USING own_id;
      IF n=0 THEN RAISE EXCEPTION 'Kendi kaydı okunamadı: %',tab; END IF;
      EXECUTE format('SELECT count(*) FROM public.%I WHERE %I=$1',tab,col) INTO n USING other_id;
      IF n<>0 THEN RAISE EXCEPTION 'Başkasının kaydı okundu: %',tab; END IF;
      IF tab='ordu_gecmisi' THEN CONTINUE; END IF;
      col:=CASE tab WHEN 'oyuncu_notlari' THEN 'note_text' WHEN 'operasyonlar' THEN 'hedef_oyuncu' ELSE 'koy_adi' END;
      EXECUTE format('UPDATE public.%I SET %I=$1 WHERE id=$2',tab,col) USING 'Test güncel',own_id;
      GET DIAGNOSTICS n=ROW_COUNT;
      IF n<>1 THEN RAISE EXCEPTION 'Kendi kaydı güncellenemedi: %',tab; END IF;
      EXECUTE format('UPDATE public.%I SET %I=$1 WHERE id=$2',tab,col) USING 'Test',other_id;
      GET DIAGNOSTICS n=ROW_COUNT;
      IF n<>0 THEN RAISE EXCEPTION 'Başkasının kaydı güncellendi: %',tab; END IF;
      EXECUTE format('DELETE FROM public.%I WHERE id=$1',tab) USING other_id;
      GET DIAGNOSTICS n=ROW_COUNT;
      IF n<>0 THEN RAISE EXCEPTION 'Başkasının kaydı silindi: %',tab; END IF;
    END LOOP;
  END LOOP;
END $$;
RESET ROLE;
UPDATE public.kullanici_paketleri SET starts_at=now()-interval '2 hours', expires_at=now()-interval '1 hour'
 WHERE user_id=current_setting('ahir.member')::uuid;
SET LOCAL ROLE authenticated;
DO $$
DECLARE n bigint; tab text; col text; world uuid:='6e00bf4f-3c9a-47da-bda8-dd17646a942f';
BEGIN
  IF public.kisisel_pro_aktif() THEN RAISE EXCEPTION 'Süresi biten Pro etkin'; END IF;
  FOREACH tab IN ARRAY ARRAY['rakipler','operasyonlar','oyuncu_notlari','ordu_gecmisi'] LOOP
    EXECUTE format('SELECT count(*) FROM public.%I',tab) INTO n;
    IF n<>0 THEN RAISE EXCEPTION 'Free premium okuma: %',tab; END IF;
    IF tab='ordu_gecmisi' THEN CONTINUE; END IF;
    col:=CASE tab WHEN 'oyuncu_notlari' THEN 'note_text' WHEN 'operasyonlar' THEN 'hedef_oyuncu' ELSE 'koy_adi' END;
    EXECUTE format('UPDATE public.%I SET %I=$1 WHERE id=-900042',tab,col) USING 'Test';
    GET DIAGNOSTICS n=ROW_COUNT;
    IF n<>0 THEN RAISE EXCEPTION 'Free premium güncelleme'; END IF;
    EXECUTE format('DELETE FROM public.%I WHERE id=-900042',tab);
    GET DIAGNOSTICS n=ROW_COUNT;
    IF n<>0 THEN RAISE EXCEPTION 'Free premium silme'; END IF;
  END LOOP;
  BEGIN
    INSERT INTO public.rakipler(world_id,oyuncu_adi,koy_adi,x_koordinat,y_koordinat) VALUES(world,'Test','Test',10,10);
    RAISE EXCEPTION 'Free rakip oluşturdu';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN
    INSERT INTO public.operasyonlar(world_id,saldiran_oyuncu,saldiran_koordinat,hedef_oyuncu,hedef_koordinat,saldiri_turu,asker_hizi,sure,cikis_saati,varis_saati)
      VALUES(world,'Test','10|10','Test','11|11','Test','1','1',now(),now());
    RAISE EXCEPTION 'Free operasyon oluşturdu';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN
    INSERT INTO public.oyuncu_notlari(world_id,player_name,note_text) VALUES(world,'26.4','Test');
    RAISE EXCEPTION 'Free not oluşturdu';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  DELETE FROM public.ordular WHERE id=-900042;
  IF NOT FOUND THEN RAISE EXCEPTION 'Free kendi ordusunu silemedi'; END IF;
  INSERT INTO public.ordular(id,world_id,kullanici_adi,koy_adi,x_koordinat,y_koordinat,irk,asker_verileri)
    VALUES(-900042,world,'26.4','Test',10,10,'Cermen','{}');
  UPDATE public.ordular SET koy_adi='Free' WHERE id=-900042;
  IF NOT FOUND OR NOT EXISTS(SELECT FROM public.ordular WHERE id=-900042 AND koy_adi='Free') THEN RAISE EXCEPTION 'Free ordu CRUD'; END IF;
END $$;
DO $$
DECLARE tab text; n bigint;
BEGIN
  PERFORM set_config('request.jwt.claim.sub',current_setting('ahir.admin'),true);
  IF EXISTS (SELECT FROM public.ordular WHERE id=-900042) THEN RAISE EXCEPTION 'Free kaydı yöneticiye görünür'; END IF;
  BEGIN
    UPDATE public.ordular SET kullanici_id=current_setting('ahir.member')::uuid WHERE id=-900041;
    RAISE EXCEPTION 'Başka hesaba legacy FK yazıldı';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN
    INSERT INTO public.oyuncu_notlari(world_id,player_name,note_text,author_id)
    VALUES('6e00bf4f-3c9a-47da-bda8-dd17646a942f','Test','Test',current_setting('ahir.member')::uuid);
    RAISE EXCEPTION 'Başka yazar adına not oluşturuldu';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  FOREACH tab IN ARRAY ARRAY['rakipler','operasyonlar','oyuncu_notlari'] LOOP
    EXECUTE format('DELETE FROM public.%I WHERE id=-900041',tab);
    GET DIAGNOSTICS n=ROW_COUNT;
    IF n<>1 THEN RAISE EXCEPTION 'Kendi kaydı silinemedi: %',tab; END IF;
  END LOOP;
END $$;
ROLLBACK;
