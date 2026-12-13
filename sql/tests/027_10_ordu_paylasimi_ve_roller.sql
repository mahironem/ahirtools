-- Ekip Ruhu paylaşım ve rol sınırları; yalnız ahirtools-test, tüm fixture'lar ROLLBACK.
BEGIN;
DO $$
DECLARE a uuid; m uuid; g uuid:=gen_random_uuid(); w uuid:='6e00bf4f-3c9a-47da-bda8-dd17646a942f'; s uuid:=gen_random_uuid(); private_id bigint;
BEGIN
  SELECT id INTO STRICT a FROM public.profiller WHERE rol='admin';
  SELECT p.id INTO STRICT m FROM public.profiller p JOIN auth.users u ON u.id=p.id WHERE u.email='testuye@ahirtools.com';
  INSERT INTO public.gruplar(id,owner_id,world_id,name) VALUES(g,a,w,'027.10 Ordu paylaşımı');
  INSERT INTO public.grup_uyeleri(group_id,user_id,role,can_plan) VALUES(g,a,'manager',true),(g,m,'member',false);
  INSERT INTO public.map_snapshots(id,world_id,snapshot_date,status,village_count,source_sha256) VALUES(s,w,'9999-12-31','ready',4,repeat('e',64));
  INSERT INTO public.map_villages(snapshot_id,village_id,tile_id,x,y,tribe,village_name,player_id,player_name,alliance_id,alliance_tag,population) VALUES
    (s,991001,991001,10,10,1,'Saldırı Köyü',991001,'RolOyuncusu',0,'',100),
    (s,991002,991002,11,10,1,'Savunma Köyü',991001,'RolOyuncusu',0,'',100),
    (s,991003,991003,12,10,1,'Boş Köy',991001,'RolOyuncusu',0,'',100),
    (s,991004,991004,20,10,1,'Gizli Köy',991002,'GizliOyuncu',0,'',100);
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  private_id:=public.grup_ordusu_yonetici_kaydet(g,NULL,jsonb_build_object('kullanici_adi','GizliOyuncu','koy_adi','Gizli Köy','x_koordinat',20,'y_koordinat',10,'irk','Roma','asker_verileri',jsonb_build_object('Emperyan',25)));
  UPDATE public.ordular SET ekip_paylasimi=false WHERE id=private_id;
  PERFORM set_config('ahir.private_id',private_id::text,true);
  PERFORM set_config('ahir.g',g::text,true); PERFORM set_config('ahir.a',a::text,true); PERFORM set_config('ahir.m',m::text,true);
END $$;

DO $$
BEGIN
  IF (SELECT count(*) FROM public.ekip_ordu_otomatik_rol('Roma',
      jsonb_build_object('Emperyan',1,'Koçbaşı',2,'Pretoryan',2,'Lejyoner',5))
      WHERE saldiri AND NOT savunma)<>1 THEN RAISE EXCEPTION 'Eşit puanda otomatik rol tek saldırı olmalı'; END IF;
END $$;

SET LOCAL ROLE authenticated;
DO $$
DECLARE g uuid:=current_setting('ahir.g')::uuid; a uuid:=current_setting('ahir.a')::uuid; m uuid:=current_setting('ahir.m')::uuid;
  attack_id bigint; defense_id bigint; zero_id bigint; task_id bigint; payload jsonb;
BEGIN
  IF has_function_privilege('anon','public.grup_ordusu_paylasim_degistir(uuid,bigint,boolean)','EXECUTE')
    OR has_function_privilege('anon','public.grup_ordusu_rol_uye(uuid,bigint,boolean,boolean)','EXECUTE')
    OR has_function_privilege('anon','public.grup_ordusu_rol_yonetici(uuid,bigint,boolean,boolean)','EXECUTE')
    OR has_function_privilege('anon','public.grup_ordularim_paylasilan(uuid)','EXECUTE')
    OR has_table_privilege('authenticated','public.ekip_ordu_birim_istatistikleri','SELECT') THEN RAISE EXCEPTION 'Ordu paylaşım izinleri fazla açık'; END IF;

  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  PERFORM public.grup_harita_bagla(g,991001);
  attack_id:=public.grup_ordusu_kaydet(g,NULL,jsonb_build_object('kullanici_adi','sahte','koy_adi','sahte','x_koordinat',10,'y_koordinat',10,'irk','Roma','asker_verileri',jsonb_build_object('Emperyan',10)));
  defense_id:=public.grup_ordusu_kaydet(g,NULL,jsonb_build_object('kullanici_adi','sahte','koy_adi','sahte','x_koordinat',11,'y_koordinat',10,'irk','Roma','asker_verileri',jsonb_build_object('Pretoryan',10)));
  zero_id:=public.grup_ordusu_kaydet(g,NULL,jsonb_build_object('kullanici_adi','sahte','koy_adi','sahte','x_koordinat',12,'y_koordinat',10,'irk','Roma','asker_verileri',jsonb_build_object('Emperyan',0,'_birlik','123','_kp','YOK')));
  IF EXISTS(SELECT FROM public.grup_ordulari(g)) OR EXISTS(SELECT FROM public.grup_ordularim_paylasilan(g))
    THEN RAISE EXCEPTION 'Paylaşılmamış ordular liste RPC’lerinde göründü'; END IF;
  PERFORM public.grup_ordusu_paylasim_degistir(g,attack_id,true);
  PERFORM public.grup_ordusu_paylasim_degistir(g,defense_id,true);
  PERFORM public.grup_ordusu_paylasim_degistir(g,zero_id,true);
  IF (SELECT ekip_auto_saldiri FROM public.grup_ordulari(g) WHERE id=attack_id) IS DISTINCT FROM true
    OR (SELECT ekip_auto_savunma FROM public.grup_ordulari(g) WHERE id=attack_id) IS DISTINCT FROM false
    OR (SELECT ekip_auto_savunma FROM public.grup_ordulari(g) WHERE id=defense_id) IS DISTINCT FROM true
    OR (SELECT ekip_auto_saldiri FROM public.grup_ordulari(g) WHERE id=defense_id) IS DISTINCT FROM false THEN RAISE EXCEPTION 'Otomatik saldırı/savunma sınıflaması yanlış'; END IF;
  IF (SELECT count(*) FROM public.grup_ordulari(g))<>3 THEN RAISE EXCEPTION 'Üye sıfır ordusunu veya kendi köyünü göremedi'; END IF;

  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  IF EXISTS(SELECT FROM public.grup_ordulari(g)) THEN RAISE EXCEPTION 'Paylaşılmayan ordu yöneticide göründü'; END IF;
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  PERFORM public.grup_ordusu_paylasim_degistir(g,attack_id,true);
  PERFORM public.grup_ordusu_paylasim_degistir(g,defense_id,true);
  PERFORM public.grup_ordusu_paylasim_degistir(g,zero_id,true);
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  IF (SELECT count(*) FROM public.grup_ordulari(g))<>3 OR NOT EXISTS(SELECT FROM public.grup_ordulari(g) WHERE id=zero_id)
    THEN RAISE EXCEPTION 'Yetkiliye paylaşılmış tüm grup orduları gösterilmeliydi'; END IF;

  PERFORM public.grup_ordusu_rol_yonetici(g,attack_id,true,true);
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  PERFORM public.grup_ordusu_kaydet(g,attack_id,jsonb_build_object('kullanici_adi','x','koy_adi','x','x_koordinat',10,'y_koordinat',10,'irk','Roma','asker_verileri',jsonb_build_object('Pretoryan',1)));
  IF (SELECT ekip_yonetici_saldiri FROM public.grup_ordulari(g) WHERE id=attack_id) IS DISTINCT FROM true
    OR (SELECT ekip_yonetici_savunma FROM public.grup_ordulari(g) WHERE id=attack_id) IS DISTINCT FROM true THEN RAISE EXCEPTION 'Üye güncellemesi yönetici rolünü ezdi'; END IF;
  PERFORM public.grup_ordusu_rol_uye(g,attack_id,true,true);
  IF (SELECT ekip_uye_saldiri AND ekip_uye_savunma FROM public.grup_ordulari(g) WHERE id=attack_id) IS DISTINCT FROM true
    THEN RAISE EXCEPTION 'Üye hibrit rolü kaydedilmedi'; END IF;
  BEGIN PERFORM public.grup_ordusu_rol_yonetici(g,attack_id,false,false); RAISE EXCEPTION 'Üye yönetici rolü yazdı';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM public.grup_ordusu_rol_uye(g,attack_id,false,true);
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  PERFORM public.grup_planlama_izni_ver(g,m,true);
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  IF (SELECT count(*) FROM public.grup_ordularim(g))<>3 OR (SELECT count(*) FROM public.grup_ordularim_paylasilan(g))<>3
    OR (SELECT count(*) FROM public.grup_ordulari(g))<>3
    OR EXISTS(SELECT FROM public.grup_ordulari(g) WHERE id=current_setting('ahir.private_id')::bigint)
    THEN RAISE EXCEPTION 'Planlayıcı üye kendi ve paylaşılan grup ordularını doğru göremedi'; END IF;
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  IF (SELECT ekip_uye_savunma FROM public.grup_ordulari(g) WHERE id=attack_id) IS DISTINCT FROM true THEN RAISE EXCEPTION 'Üye rol tercihi kaydedilmedi'; END IF;

  payload:=jsonb_build_object('saldiran_oyuncu','sahte','saldiran_koordinat','(10|10)','hedef_oyuncu','Hedef','hedef_koordinat','(15|15)',
    'saldiri_turu','Saldırı','asker_hizi','3','papuc','Yok','tilsim','1x Normal','sure','00:10:00','cikis_saati',now(),'varis_saati',now()+interval '10 minutes','saldiri_sayisi',1);
  task_id:=public.grup_gorevi_olustur(g,m,payload);
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  PERFORM public.grup_ordusu_paylasim_degistir(g,attack_id,false);
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  IF EXISTS(SELECT FROM public.grup_ordulari(g) WHERE id=attack_id) THEN RAISE EXCEPTION 'Paylaşımı kapatılan ordu yöneticiye görünmeye devam etti'; END IF;
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  IF EXISTS(SELECT FROM public.grup_ordulari(g) WHERE id=attack_id)
    OR EXISTS(SELECT FROM public.grup_ordularim_paylasilan(g) WHERE id=attack_id)
    OR NOT EXISTS(SELECT FROM public.grup_ordularim(g) WHERE id=attack_id)
    THEN RAISE EXCEPTION 'Paylaşım kapanınca yalnız arşiv/listeden gizlenmeli; ordu kaydı korunmalı'; END IF;
  BEGIN PERFORM public.grup_gorevi_olustur(g,m,payload); RAISE EXCEPTION 'Paylaşılmayan orduya yeni görev atandı';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
