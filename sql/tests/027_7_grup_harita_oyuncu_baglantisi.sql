-- Grup içi Travian oyuncu eşleşmesi ve harita köyü doğrulaması. Yalnız ahirtools-test.
BEGIN;
DO $$
DECLARE a uuid; m uuid; g uuid:=gen_random_uuid(); w uuid:='6e00bf4f-3c9a-47da-bda8-dd17646a942f'; s uuid:=gen_random_uuid();
BEGIN
  SELECT id INTO STRICT a FROM public.profiller WHERE rol='admin';
  SELECT p.id INTO STRICT m FROM public.profiller p JOIN auth.users u ON u.id=p.id WHERE u.email='testuye@ahirtools.com';
  INSERT INTO public.gruplar(id,owner_id,world_id,name) VALUES(g,a,w,'027.7 Harita sahipliği');
  INSERT INTO public.grup_uyeleri(group_id,user_id,role,can_plan) VALUES(g,a,'manager',true),(g,m,'member',false);
  INSERT INTO public.map_snapshots(id,world_id,snapshot_date,status,village_count,source_sha256)
    VALUES(s,w,'9999-12-31','ready',3,repeat('a',64));
  INSERT INTO public.map_villages(snapshot_id,village_id,tile_id,x,y,tribe,village_name,player_id,player_name,alliance_id,alliance_tag,population)
    VALUES(s,999001,999001,10,10,1,'Harita Köyü',999001,'HaritaOyuncusu',0,'',500),
          (s,999002,999002,11,10,1,'İkinci Köy',999001,'HaritaOyuncusu',0,'',250),
          (s,999003,999003,12,10,1,'Diğer Oyuncu Köyü',999002,'BaşkaOyuncu',0,'',300);
  PERFORM set_config('ahir.g',g::text,true); PERFORM set_config('ahir.a',a::text,true); PERFORM set_config('ahir.m',m::text,true);
END $$;
SET LOCAL ROLE authenticated;
DO $$
DECLARE g uuid:=current_setting('ahir.g')::uuid; a uuid:=current_setting('ahir.a')::uuid; m uuid:=current_setting('ahir.m')::uuid;
        p record; v record; aid bigint; tid bigint; batch_ids bigint[]; payload jsonb;
BEGIN
  IF has_function_privilege('anon','public.grup_harita_bagla(uuid,integer)','EXECUTE') OR
     has_function_privilege('anon','public.grup_ordulari_toplu_kaydet(uuid,jsonb)','EXECUTE') OR
     has_table_privilege('authenticated','public.grup_harita_oyuncu_baglantilari','SELECT') THEN RAISE EXCEPTION 'Harita hesabı erişim izni hatalı'; END IF;
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  SELECT * INTO STRICT p FROM public.grup_harita_oyuncu_ara(g,'Har') WHERE player_id=999001;
  IF p.village_count<>2 OR p.player_name<>'HaritaOyuncusu' THEN RAISE EXCEPTION 'Önek araması hatalı'; END IF;
  BEGIN PERFORM public.grup_harita_oyuncu_ara(g,'Ha'); RAISE EXCEPTION 'İki harfle arama kabul edildi';
    EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  PERFORM public.grup_harita_bagla(g,999001);
  SELECT * INTO STRICT v FROM public.grup_harita_koylerim(g) WHERE x=10 AND y=10;
  IF v.village_name<>'Harita Köyü' OR v.snapshot_date<>'9999-12-31' THEN RAISE EXCEPTION 'Üyenin köyleri yanlış'; END IF;
  BEGIN PERFORM public.grup_harita_bagla(g,999001); -- same account is idempotent
  EXCEPTION WHEN OTHERS THEN RAISE EXCEPTION 'Aynı oyuncu tekrar bağlanamadı'; END;
  BEGIN PERFORM public.grup_harita_bagla(g,999002); RAISE EXCEPTION 'Üye ikinci Travian hesabını bağladı';
    EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    aid:=public.grup_ordusu_kaydet(g,NULL,jsonb_build_object('kullanici_adi','SahteAd','koy_adi','SahteKöy','x_koordinat',12,'y_koordinat',12,'irk','Roma','asker_verileri','{}'::jsonb));
    RAISE EXCEPTION 'Haritada bulunmayan köy orduya kaydedildi';
  EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  aid:=public.grup_ordusu_kaydet(g,NULL,jsonb_build_object('kullanici_adi','SahteAd','koy_adi','SahteKöy','x_koordinat',10,'y_koordinat',10,'irk','Roma','asker_verileri','{}'::jsonb));
  IF NOT EXISTS(SELECT FROM public.grup_ordulari(g) WHERE id=aid AND kullanici_adi='HaritaOyuncusu' AND koy_adi='Harita Köyü' AND map_player_id=999001) THEN
    RAISE EXCEPTION 'Ordu sahibi haritadan türetilmedi'; END IF;
  batch_ids:=public.grup_ordulari_toplu_kaydet(g,jsonb_build_array(jsonb_build_object('ordu_id',aid,'ordu',jsonb_build_object(
    'kullanici_adi','SahteAd','koy_adi','SahteKöy','x_koordinat',10,'y_koordinat',10,'irk','Roma','asker_verileri',jsonb_build_object('Phalanx',7,'Casus',2,'Göçmen',1,'Kahraman',1)) )));
  IF batch_ids<>ARRAY[aid] OR NOT EXISTS(SELECT FROM public.grup_ordulari(g) WHERE id=aid AND asker_verileri->>'Phalanx'='7' AND asker_verileri->>'Casus'='2') THEN
    RAISE EXCEPTION 'Toplu ordu kaydı bütün birlik alanlarını saklamadı'; END IF;
  PERFORM public.grup_ordusu_paylasim_degistir(g,aid,true);
  BEGIN
    PERFORM public.grup_ordulari_toplu_kaydet(g,jsonb_build_array(
      jsonb_build_object('ordu_id',aid,'ordu',jsonb_build_object('kullanici_adi','x','koy_adi','x','x_koordinat',10,'y_koordinat',10,'irk','Roma','asker_verileri',jsonb_build_object('Phalanx',999))),
      jsonb_build_object('ordu_id',NULL,'ordu',jsonb_build_object('kullanici_adi','x','koy_adi','x','x_koordinat',13,'y_koordinat',13,'irk','Roma','asker_verileri','{}'::jsonb))));
    RAISE EXCEPTION 'Hatalı ikinci satır tüm paketi geri almadı';
  EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  IF (SELECT asker_verileri->>'Phalanx' FROM public.grup_ordulari(g) WHERE id=aid)<>'7' THEN RAISE EXCEPTION 'Toplu kayıt atomik değil'; END IF;
  payload:=jsonb_build_object('saldiran_oyuncu','SahteOyuncu','saldiran_koordinat','(10|10)','hedef_oyuncu','Hedef','hedef_koordinat','(15|15)',
    'saldiri_turu','Saldırı','asker_hizi','3','papuc','Yok','tilsim','1x Normal','sure','00:10:00','cikis_saati',now(),'varis_saati',now()+interval '10 minutes','saldiri_sayisi',1);
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  tid:=public.grup_gorevi_olustur(g,m,payload);
  IF NOT EXISTS(SELECT FROM public.grup_gorevleri_yetkili(g) WHERE id=tid AND saldiran_oyuncu='HaritaOyuncusu') THEN RAISE EXCEPTION 'Görev oyuncu adı haritadan türetilmedi'; END IF;
  BEGIN PERFORM public.grup_gorevi_olustur(g,m,payload||jsonb_build_object('saldiran_koordinat','(12|12)')); RAISE EXCEPTION 'Başkasının koordinatı göreve girdi';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  IF NOT EXISTS(SELECT FROM public.grup_harita_baglantilari(g) WHERE user_id=m AND player_id=999001) THEN RAISE EXCEPTION 'Yetkili eşleşmeyi göremedi'; END IF;
  PERFORM public.grup_harita_baglantisi_kaldir(g,m);
  IF EXISTS(SELECT FROM public.grup_harita_baglantilari(g) WHERE user_id=m) OR NOT EXISTS(SELECT FROM public.grup_ordulari(g) WHERE id=aid) OR NOT EXISTS(SELECT FROM public.grup_gorevleri_yetkili(g) WHERE id=tid) THEN
    RAISE EXCEPTION 'Eşleşme kaldırılırken ordu/görev korunmadı veya sahiplik sürüyor'; END IF;
  PERFORM public.grup_harita_bagla(g,999001);
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  BEGIN PERFORM public.grup_harita_baglantisi_kaldir(g,m); RAISE EXCEPTION 'Normal üye eşleşme kaldırdı';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
