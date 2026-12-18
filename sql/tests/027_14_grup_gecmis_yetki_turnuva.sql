BEGIN;
DO $$
DECLARE a uuid; m uuid; g uuid:=gen_random_uuid(); w uuid:='6e00bf4f-3c9a-47da-bda8-dd17646a942f'; s uuid:=gen_random_uuid();
BEGIN
 SELECT id INTO STRICT a FROM public.profiller WHERE rol='admin';
 SELECT p.id INTO STRICT m FROM public.profiller p JOIN auth.users u ON u.id=p.id WHERE u.email='testuye@ahirtools.com';
 INSERT INTO public.gruplar(id,owner_id,world_id,name) VALUES(g,a,w,'027.34 Arşiv testi');
 INSERT INTO public.grup_uyeleri(group_id,user_id,role,can_plan) VALUES(g,a,'manager',true),(g,m,'member',false);
 INSERT INTO public.map_snapshots(id,world_id,snapshot_date,status,village_count,source_sha256) VALUES(s,w,'9999-12-31','ready',2,repeat('e',64));
 INSERT INTO public.map_villages(snapshot_id,village_id,tile_id,x,y,tribe,village_name,player_id,player_name,alliance_id,alliance_tag,population) VALUES
 (s,995001,995001,10,10,1,'Test A',995001,'Test A',0,'',100), (s,995002,995002,11,11,1,'Test B',995002,'Test B',0,'',100);
 PERFORM set_config('ahir.g',g::text,true); PERFORM set_config('ahir.a',a::text,true); PERFORM set_config('ahir.m',m::text,true);
END $$;
SET LOCAL ROLE authenticated;
DO $$
DECLARE g uuid:=current_setting('ahir.g')::uuid; a uuid:=current_setting('ahir.a')::uuid; m uuid:=current_setting('ahir.m')::uuid; aa bigint; ma bigint; ah bigint; mh bigint; original jsonb;
BEGIN
 PERFORM set_config('request.jwt.claim.sub',a::text,true); PERFORM public.grup_harita_bagla(g,995001);
 aa:=public.grup_ordusu_kaydet(g,NULL,jsonb_build_object('kullanici_adi','Test A','koy_adi','Test A','x_koordinat',10,'y_koordinat',10,'irk','Roma','guc_puani',120,'durum','Aktif','turnuva_yeri',12,'asker_verileri',jsonb_build_object('Lejyoner',3)));
 PERFORM public.grup_ordusu_paylasim_degistir(g,aa,true);
 SELECT id INTO STRICT ah FROM public.grup_ordu_gecmisi(g) WHERE army_id=aa ORDER BY id DESC LIMIT 1;
 PERFORM set_config('request.jwt.claim.sub',m::text,true); PERFORM public.grup_harita_bagla(g,995002);
 ma:=public.grup_ordusu_kaydet(g,NULL,jsonb_build_object('kullanici_adi','Test B','koy_adi','Test B','x_koordinat',11,'y_koordinat',11,'irk','Roma','guc_puani',80,'durum','Aktif','turnuva_yeri',15,'asker_verileri',jsonb_build_object('Lejyoner',2)));
 PERFORM public.grup_ordusu_paylasim_degistir(g,ma,true);
 SELECT id INTO STRICT mh FROM public.grup_ordu_gecmisi(g) WHERE army_id=ma ORDER BY id DESC LIMIT 1;
 IF EXISTS(SELECT FROM public.grup_ordu_gecmisi(g) WHERE id=ah) OR NOT EXISTS(SELECT FROM public.grup_ordu_gecmisi(g) WHERE id=mh AND snapshot->>'turnuva_yeri'='15') THEN RAISE EXCEPTION 'Üye görünürlüğü veya TY hatalı'; END IF;
 BEGIN PERFORM public.grup_ordu_gecmisi_duzenle(g,ah,'{}',1,0); RAISE EXCEPTION 'Başkasının kaydı düzenlendi'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.grup_ordu_gecmisi_toplu_sil(g,ARRAY[mh,ah]); RAISE EXCEPTION 'Yetkisiz karma seçim silindi'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF NOT EXISTS(SELECT FROM public.grup_ordu_gecmisi(g) WHERE id=mh) THEN RAISE EXCEPTION 'Karma seçim kısmen silindi'; END IF;
 SELECT asker_verileri INTO original FROM public.grup_ordulari(g) WHERE id=ma;
 PERFORM public.grup_ordu_gecmisi_duzenle(g,mh,jsonb_build_object('Lejyoner',7),14,280);
 IF NOT EXISTS(SELECT FROM public.grup_ordu_gecmisi(g) WHERE id=mh AND snapshot->>'turnuva_yeri'='14' AND snapshot->'asker_verileri'->>'Lejyoner'='7') OR (SELECT asker_verileri FROM public.grup_ordulari(g) WHERE id=ma) IS DISTINCT FROM original THEN RAISE EXCEPTION 'Geçmiş düzenleme hatalı'; END IF;
 PERFORM public.grup_ordu_gecmisi_toplu_sil(g,ARRAY[mh]);
 IF EXISTS(SELECT FROM public.grup_ordu_gecmisi(g) WHERE id=mh) OR (SELECT asker_verileri FROM public.grup_ordulari(g) WHERE id=ma) IS DISTINCT FROM original THEN RAISE EXCEPTION 'Geçmiş silme hatalı'; END IF;
END $$;
ROLLBACK;
