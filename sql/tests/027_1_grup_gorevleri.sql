BEGIN;
DO $$
DECLARE a uuid; m uuid; g uuid:=gen_random_uuid(); w uuid:='6e00bf4f-3c9a-47da-bda8-dd17646a942f';
        s uuid:=gen_random_uuid();
BEGIN
 SELECT id INTO STRICT a FROM public.profiller WHERE rol='admin';
 SELECT p.id INTO STRICT m FROM public.profiller p JOIN auth.users u ON u.id=p.id
 WHERE p.rol='oyuncu' AND u.email='testuye@ahirtools.com';
 PERFORM set_config('ahir.a',a::text,true);
 PERFORM set_config('ahir.m',m::text,true);
 PERFORM set_config('ahir.g',g::text,true);
 IF EXISTS(SELECT FROM public.kullanici_paketleri WHERE user_id=m AND starts_at<=now() AND expires_at>now() AND plan_code<>'free')
 THEN RAISE EXCEPTION 'Ücretsiz test hesabı bekleniyor'; END IF;
 INSERT INTO public.gruplar(id,owner_id,world_id,name) VALUES(g,a,w,'27.1 Test');
 INSERT INTO public.grup_uyeleri(group_id,user_id,role,can_plan) VALUES(g,a,'manager',true),(g,m,'member',false);
 INSERT INTO public.map_snapshots(id,world_id,snapshot_date,status,village_count,source_sha256) VALUES(s,w,'2099-12-31','ready',2,repeat('b',64));
 INSERT INTO public.map_villages(snapshot_id,village_id,tile_id,x,y,tribe,village_name,player_id,player_name,alliance_id,alliance_tag,population)
 VALUES(s,971001,971001,1,1,1,'Üye Köyü',971001,'ÜyeHaritaOyuncusu',0,'',100),(s,971002,971002,3,3,2,'Kurucu Köyü',971002,'KurucuHaritaOyuncusu',0,'',100);
 IF has_function_privilege('anon','public.grup_gorevlerim(uuid)','EXECUTE') OR
    has_function_privilege('anon','public.grup_gorevi_olustur(uuid,uuid,jsonb)','EXECUTE')
 THEN RAISE EXCEPTION 'Anon RPC erişimi'; END IF;
END $$;
SET LOCAL ROLE authenticated;
DO $$
DECLARE a uuid:=current_setting('ahir.a')::uuid; m uuid:=current_setting('ahir.m')::uuid;
 g uuid:=current_setting('ahir.g')::uuid; rid bigint; other_id bigint; member_army bigint; admin_army bigint;
 payload jsonb:=jsonb_build_object('saldiran_oyuncu','Aynı oyun adı','saldiran_koordinat','(1|1)',
 'hedef_oyuncu','Test','hedef_koordinat','(2|2)','saldiri_turu','Test','asker_hizi','1',
 'sure','1','cikis_saati',now(),'varis_saati',now()+interval '1 hour');
BEGIN
 PERFORM set_config('request.jwt.claim.sub',m::text,true);
 PERFORM public.grup_harita_bagla(g,971001);
 member_army:=public.grup_ordusu_kaydet(g,NULL,jsonb_build_object('kullanici_adi','x','koy_adi','x','x_koordinat',1,'y_koordinat',1,'irk','Roma','asker_verileri',jsonb_build_object('Emperyan',1)));
 PERFORM public.grup_ordusu_paylasim_degistir(g,member_army,true);
 PERFORM set_config('request.jwt.claim.sub',a::text,true);
 PERFORM public.grup_harita_bagla(g,971002);
 admin_army:=public.grup_ordusu_kaydet(g,NULL,jsonb_build_object('kullanici_adi','x','koy_adi','x','x_koordinat',3,'y_koordinat',3,'irk','Cermen','asker_verileri',jsonb_build_object('Tokmak Sallayan',1)));
 PERFORM public.grup_ordusu_paylasim_degistir(g,admin_army,true);
 rid:=public.grup_gorevi_olustur(g,m,payload);
 other_id:=public.grup_gorevi_olustur(g,a,payload||jsonb_build_object('saldiran_oyuncu','KurucuHaritaOyuncusu','saldiran_koordinat','(3|3)'));
 BEGIN
   PERFORM public.grup_gorevi_olustur(g,gen_random_uuid(),payload);
   RAISE EXCEPTION 'Üye olmayan hedef kabul edildi';
 EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 IF EXISTS(SELECT FROM public.operasyonlar WHERE id IN (rid,other_id)) THEN RAISE EXCEPTION 'Kişisel ekrana grup kaydı sızdı'; END IF;
 PERFORM set_config('request.jwt.claim.sub',m::text,true);
 IF (SELECT count(*) FROM public.grup_gorevlerim(g))<>1 OR NOT EXISTS(
   SELECT FROM public.grup_gorevlerim(g) WHERE id=rid AND owner_id=a AND atanan_uye_id=m)
 THEN RAISE EXCEPTION 'Üyeye yanlış görev listesi'; END IF;
 IF EXISTS(SELECT FROM public.grup_gorevlerim(gen_random_uuid())) THEN RAISE EXCEPTION 'Başka grup erişimi'; END IF;
 BEGIN
   PERFORM public.grup_gorevi_olustur(g,m,payload);
   RAISE EXCEPTION 'Üye yetkisiz planlama yaptı';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
INSERT INTO public.kullanici_paketleri(user_id,plan_code,source,starts_at,expires_at)
VALUES(current_setting('ahir.m')::uuid,'pro','test',now()-interval '1 day',now()+interval '1 day')
ON CONFLICT(user_id) DO UPDATE SET plan_code=excluded.plan_code,starts_at=excluded.starts_at,expires_at=excluded.expires_at;
SET LOCAL ROLE authenticated;
DO $$
BEGIN
 BEGIN
   PERFORM public.grup_gorevi_olustur(current_setting('ahir.g')::uuid,current_setting('ahir.m')::uuid,'{}');
   RAISE EXCEPTION 'Kişisel Pro yetkisiz planlama yaptı';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF (SELECT count(*) FROM public.grup_gorevlerim(current_setting('ahir.g')::uuid))<>1 THEN RAISE EXCEPTION 'Pro üye görev görünümü'; END IF;
END $$;
RESET ROLE;
DELETE FROM public.grup_uyeleri WHERE group_id=current_setting('ahir.g')::uuid AND user_id=current_setting('ahir.m')::uuid;
INSERT INTO public.grup_uyeleri(group_id,user_id) VALUES(current_setting('ahir.g')::uuid,current_setting('ahir.m')::uuid);
SET LOCAL ROLE authenticated;
DO $$
BEGIN
 IF EXISTS(SELECT FROM public.grup_gorevlerim(current_setting('ahir.g')::uuid)) THEN RAISE EXCEPTION 'Eski atama yeniden açıldı'; END IF;
END $$;
ROLLBACK;
