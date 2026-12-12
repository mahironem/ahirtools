-- Group targets and bulk planner workflow. Run on ahirtools-test only.
BEGIN;
DO $$
DECLARE v_admin uuid; v_member uuid; v_group uuid:=gen_random_uuid(); v_snapshot uuid:=gen_random_uuid();
        v_world uuid:='6e00bf4f-3c9a-47da-bda8-dd17646a942f';
BEGIN
  SELECT id INTO STRICT v_admin FROM public.profiller WHERE rol='admin';
  SELECT p.id INTO STRICT v_member FROM public.profiller p JOIN auth.users u ON u.id=p.id
    WHERE u.email='testuye@ahirtools.com';
  INSERT INTO public.gruplar(id,owner_id,world_id,name) VALUES(v_group,v_admin,v_world,'027.6 Test');
  INSERT INTO public.grup_uyeleri(group_id,user_id,role,can_plan)
    VALUES(v_group,v_admin,'manager',true),(v_group,v_member,'member',false);
  INSERT INTO public.map_snapshots(id,world_id,snapshot_date,status,village_count,source_sha256)
    VALUES(v_snapshot,v_world,'2099-12-31','ready',2,repeat('e',64));
  INSERT INTO public.map_villages(snapshot_id,village_id,tile_id,x,y,tribe,village_name,player_id,player_name,alliance_id,alliance_tag,population)
    VALUES(v_snapshot,976001,976001,10,10,1,'Planlayıcı Köyü',976001,'027.6 Planlayıcı',0,'',100),
          (v_snapshot,976002,976002,11,11,1,'Üye Köyü',976002,'027.6 Üye',0,'',100);
  PERFORM set_config('ahir.g',v_group::text,true);
  PERFORM set_config('ahir.a',v_admin::text,true);
  PERFORM set_config('ahir.m',v_member::text,true);
END $$;
SET LOCAL ROLE authenticated;
DO $$
DECLARE g uuid:=current_setting('ahir.g')::uuid; a uuid:=current_setting('ahir.a')::uuid;
        m uuid:=current_setting('ahir.m')::uuid; rid bigint; aid bigint; mid bigint; task_ids bigint[];
        payload jsonb:=jsonb_build_object('saldiran_oyuncu','027.6 Ordu','saldiran_koordinat','(10|10)',
          'hedef_oyuncu','027.6 Hedef','hedef_koordinat','(12|12)','saldiri_turu','Saldırı',
          'asker_hizi','3 - Mancınık','papuc','Yok (%0)','tilsim','1x Normal','sure','00:10:00',
          'cikis_saati',now(),'varis_saati',now()+interval '10 minutes','saldiri_sayisi',1);
BEGIN
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  PERFORM public.grup_harita_bagla(g,976001);
  aid:=public.grup_ordusu_kaydet(g,NULL,jsonb_build_object('kullanici_adi','027.6 Ordu',
    'koy_adi','Test Koyu','x_koordinat',10,'y_koordinat',10,'irk','Roma','turnuva_yeri',0,
    'guc_puani',80,'asker_verileri',jsonb_build_object('Lejyoner',2,'_birlik','Test','_kp','YOK',
      '_koc',0,'_manco',0,'_reis',0),'durum','Aktif'));
  PERFORM public.grup_ordusu_paylasim_degistir(g,aid,true);
  IF NOT EXISTS(SELECT FROM public.grup_ordu_gecmisi(g) WHERE army_id=aid AND owner_name IS NOT NULL) THEN
    RAISE EXCEPTION 'Planner did not receive group army history';
  END IF;
  rid:=public.grup_rakip_kaydet(g,NULL,jsonb_build_object('oyuncu_adi','027.6 Hedef',
    'koy_adi','Test Köyü','x_koordinat',12,'y_koordinat',12,'birlik','Test','irk','Cermen',
    'koy_turu','Merkez','notlar','Grup kapsamı'));
  IF (SELECT count(*) FROM public.grup_rakipleri(g))<>1 OR
     NOT EXISTS(SELECT FROM public.grup_rakipleri(g) WHERE id=rid AND group_id=g) THEN
    RAISE EXCEPTION 'Planner did not receive group-scoped target';
  END IF;
  IF has_function_privilege('anon','public.grup_rakipleri(uuid)','EXECUTE') OR
     has_function_privilege('anon','public.grup_gorevleri_olustur(uuid,jsonb)','EXECUTE') THEN
    RAISE EXCEPTION 'Anonymous RPC grant found';
  END IF;
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  PERFORM public.grup_harita_bagla(g,976002);
  mid:=public.grup_ordusu_kaydet(g,NULL,jsonb_build_object('kullanici_adi','027.6 Üye Ordu',
    'koy_adi','Üye Test Köyü','x_koordinat',11,'y_koordinat',11,'irk','Roma','turnuva_yeri',0,
    'guc_puani',40,'asker_verileri',jsonb_build_object('Lejyoner',1,'_birlik','Test','_kp','YOK',
      '_koc',0,'_manco',0,'_reis',0),'durum','Aktif'));
  PERFORM public.grup_ordusu_paylasim_degistir(g,mid,true);
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  task_ids:=public.grup_gorevleri_olustur(g,jsonb_build_array(
    jsonb_build_object('atanan_uye_id',m,'gorev',payload||jsonb_build_object('saldiran_oyuncu','027.6 Üye','saldiran_koordinat','(11|11)'))));
  IF cardinality(task_ids)<>1 OR NOT EXISTS(
    SELECT FROM public.grup_gorevleri_yetkili(g) WHERE id=task_ids[1] AND atanan_uye_id=m) THEN
    RAISE EXCEPTION 'Atomic group task creation failed';
  END IF;
  PERFORM public.grup_gorevi_guncelle(g,task_ids[1],m,payload||jsonb_build_object('saldiran_oyuncu','027.6 Üye','saldiran_koordinat','(11|11)','oyuncu_notu','Güncellendi'));
  IF NOT EXISTS(SELECT FROM public.grup_gorevleri_yetkili(g) WHERE id=task_ids[1] AND oyuncu_notu='Güncellendi') THEN
    RAISE EXCEPTION 'Group task update failed';
  END IF;
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  IF (SELECT count(*) FROM public.grup_ordu_gecmisi(g))<>1 OR
     NOT EXISTS(SELECT FROM public.grup_ordu_gecmisi(g) WHERE army_id=mid AND owner_name IS NOT NULL) THEN
    RAISE EXCEPTION 'Member history was not limited to their own group army';
  END IF;
  IF EXISTS(SELECT FROM public.rakipler WHERE group_id=g) OR
     EXISTS(SELECT FROM public.ordu_gecmisi WHERE group_id=g) THEN
    RAISE EXCEPTION 'Member can read manager-only group data directly';
  END IF;
  IF EXISTS(SELECT FROM public.grup_rakipleri(g)) OR
     EXISTS(SELECT FROM public.grup_gorevleri_yetkili(g)) OR
     EXISTS(SELECT FROM public.grup_ordu_gecmisi(g) WHERE army_id=aid) THEN
    RAISE EXCEPTION 'Non-planner can read group-wide data';
  END IF;
  BEGIN
    PERFORM public.grup_ordusu_sil(g,aid);
    RAISE EXCEPTION 'Member deleted another member army';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN
    PERFORM public.grup_rakip_kaydet(g,NULL,jsonb_build_object('oyuncu_adi','No','koy_adi','No','x_koordinat',1,'y_koordinat',1));
    RAISE EXCEPTION 'Non-planner wrote a group target';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN
    PERFORM public.grup_gorevleri_olustur(g,jsonb_build_array(jsonb_build_object('atanan_uye_id',m,'gorev',payload)));
    RAISE EXCEPTION 'Non-planner created group tasks';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  PERFORM public.grup_ordusu_sil(g,mid);
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  PERFORM public.grup_ordusu_sil(g,aid);
  PERFORM public.grup_rakipleri_sil(g,ARRAY[rid]);
  PERFORM public.grup_gorevi_sil(g,task_ids[1]);
END $$;
RESET ROLE;
ROLLBACK;
