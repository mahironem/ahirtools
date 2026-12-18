BEGIN;
DO $$
DECLARE a uuid; m uuid; g uuid:=gen_random_uuid(); w uuid:='6e00bf4f-3c9a-47da-bda8-dd17646a942f'; s uuid:=gen_random_uuid();
BEGIN
 SELECT id INTO STRICT a FROM public.profiller WHERE rol='admin';
 SELECT p.id INTO STRICT m FROM public.profiller p JOIN auth.users u ON u.id=p.id WHERE u.email='testuye@ahirtools.com';
 INSERT INTO public.gruplar(id,owner_id,world_id,name) VALUES(g,a,w,'027.35 Savunma testi');
 INSERT INTO public.grup_uyeleri(group_id,user_id,role,can_plan) VALUES(g,a,'manager',true),(g,m,'member',false);
 INSERT INTO public.map_snapshots(id,world_id,snapshot_date,status,village_count,source_sha256) VALUES(s,w,'9999-12-31','ready',1,repeat('e',64));
 INSERT INTO public.map_villages(snapshot_id,village_id,tile_id,x,y,tribe,village_name,player_id,player_name,alliance_id,alliance_tag,population) VALUES(s,995501,995501,11,11,1,'Savunma test',995501,'Savunma test',0,'',100);
 PERFORM set_config('ahir.g',g::text,true);PERFORM set_config('ahir.a',a::text,true);PERFORM set_config('ahir.m',m::text,true);
END $$;
SET LOCAL ROLE authenticated;
DO $$
DECLARE g uuid:=current_setting('ahir.g')::uuid; a uuid:=current_setting('ahir.a')::uuid; m uuid:=current_setting('ahir.m')::uuid; army bigint; ids bigint[]; task jsonb; denied boolean;
BEGIN
 IF has_function_privilege('anon','public.grup_savunma_toplu_sil(uuid,bigint[])','EXECUTE') THEN RAISE EXCEPTION 'Anon grant'; END IF;
 PERFORM set_config('request.jwt.claim.sub',m::text,true);PERFORM public.grup_harita_bagla(g,995501);
 army:=public.grup_ordusu_kaydet(g,NULL,jsonb_build_object('kullanici_adi','Savunma test','koy_adi','Savunma test','x_koordinat',11,'y_koordinat',11,'irk','Roma','turnuva_yeri',10,'guc_puani',4000,'asker_verileri',jsonb_build_object('Lejyoner',100),'durum','Aktif'));
 PERFORM public.grup_ordusu_paylasim_degistir(g,army,true);
 task:=jsonb_build_object('saldiran_oyuncu','Savunma test','saldiran_koordinat','(11|11)','hedef_oyuncu','Hedef','hedef_koordinat','(12|12)','saldiri_turu','Savunma','asker_hizi','6','papuc','1','tilsim','1x','turnuva_yeri',10,'sure','00:10:00','cikis_saati',now()+interval '1 hour','varis_saati',now()+interval '2 hours','saldiri_sayisi',1,'oyuncu_notu','10 Lejyoner · Kahraman: Var · Flama: Yok');
 PERFORM set_config('request.jwt.claim.sub',a::text,true);
 ids:=public.grup_plani_kaydet(g,'Savunma testi',jsonb_build_array(jsonb_build_object('atanan_uye_id',m,'gorev',task)));
 IF cardinality(ids)<>1 OR NOT EXISTS(SELECT FROM public.grup_gorevleri_yetkili(g) WHERE id=ids[1] AND atanan_uye_id=m) THEN RAISE EXCEPTION 'Görev atanmadı'; END IF;
 denied:=false; BEGIN PERFORM public.grup_plani_kaydet(g,'Çakışma',jsonb_build_array(jsonb_build_object('atanan_uye_id',m,'gorev',task))); EXCEPTION WHEN raise_exception THEN denied:=true; END; IF NOT denied THEN RAISE EXCEPTION 'Kahraman çakışması kabul edildi'; END IF;
 denied:=false; BEGIN PERFORM public.grup_plani_kaydet(g,'Geç',jsonb_build_array(jsonb_build_object('atanan_uye_id',m,'gorev',task||jsonb_build_object('cikis_saati',now()-interval '1 hour','oyuncu_notu','10 Lejyoner · Kahraman: Yok')))); EXCEPTION WHEN raise_exception THEN denied:=true; END; IF NOT denied THEN RAISE EXCEPTION 'Geç çıkış kabul edildi'; END IF;
 denied:=false; BEGIN PERFORM public.grup_savunma_toplu_sil(g,ARRAY[ids[1],-1]::bigint[]); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END; IF NOT denied OR NOT EXISTS(SELECT FROM public.grup_gorevleri_yetkili(g) WHERE id=ids[1]) THEN RAISE EXCEPTION 'Karma silme kısmen uygulandı'; END IF;
 denied:=false; BEGIN PERFORM public.grup_plani_kaydet(g,'Stok',jsonb_build_array(jsonb_build_object('atanan_uye_id',m,'gorev',task||jsonb_build_object('oyuncu_notu','100 Lejyoner · Kahraman: Yok')))); EXCEPTION WHEN raise_exception THEN denied:=true; END; IF NOT denied THEN RAISE EXCEPTION 'Stok aşımı kabul edildi'; END IF;
 PERFORM set_config('request.jwt.claim.sub',m::text,true);
 IF NOT EXISTS(SELECT FROM public.grup_gorevlerim(g) WHERE id=ids[1]) THEN RAISE EXCEPTION 'Görev üye ekranına ulaşmadı'; END IF;
 denied:=false; BEGIN PERFORM public.grup_savunma_toplu_sil(g,ids); EXCEPTION WHEN insufficient_privilege THEN denied:=true; END; IF NOT denied THEN RAISE EXCEPTION 'Üye yetkisiz sildi'; END IF;
 PERFORM set_config('request.jwt.claim.sub',a::text,true);
 PERFORM public.grup_gorevi_guncelle(g,ids[1],m,task||jsonb_build_object('cikis_saati',now()-interval '2 hours','varis_saati',now()-interval '1 hour'));
 IF cardinality(public.grup_plani_kaydet(g,'Kahraman serbest',jsonb_build_array(jsonb_build_object('atanan_uye_id',m,'gorev',task))))<>1 THEN RAISE EXCEPTION 'Varış sonrası kahraman serbest kalmadı'; END IF;
 IF public.grup_savunma_toplu_sil(g,ids)<>1 THEN RAISE EXCEPTION 'Silme sayısı hatalı'; END IF;
 IF EXISTS(SELECT FROM public.grup_gorevleri_yetkili(g) WHERE id=ids[1]) THEN RAISE EXCEPTION 'Görev silinmedi'; END IF;
END $$;
ROLLBACK;
