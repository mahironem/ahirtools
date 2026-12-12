BEGIN;
DO $$
DECLARE a uuid; m uuid; g uuid:=gen_random_uuid(); other_g uuid:=gen_random_uuid(); s11 uuid:=gen_random_uuid(); s8 uuid:=gen_random_uuid();
BEGIN
    SELECT id INTO STRICT a FROM public.profiller WHERE rol='admin';
    SELECT p.id INTO STRICT m FROM public.profiller p JOIN auth.users u ON p.id=u.id
      WHERE p.rol='oyuncu' AND u.email='testuye@ahirtools.com';
    PERFORM set_config('ahir.a',a::text,true);
    PERFORM set_config('ahir.m',m::text,true);
    PERFORM set_config('ahir.g',g::text,true);
    PERFORM set_config('ahir.other_g',other_g::text,true);
    INSERT INTO public.gruplar(id,owner_id,world_id,name) VALUES
      (g,a,'6e00bf4f-3c9a-47da-bda8-dd17646a942f','27.2 Test'),
      (other_g,a,'2c2f0d28-fa81-4305-8d4b-774ddde746ec','27.2 Diğer');
    INSERT INTO public.grup_uyeleri(group_id,user_id,role,can_plan)
      VALUES(g,a,'manager',true),(g,m,'member',false),(other_g,a,'manager',true);
    INSERT INTO public.map_snapshots(id,world_id,snapshot_date,status,village_count,source_sha256) VALUES
      (s11,'6e00bf4f-3c9a-47da-bda8-dd17646a942f','2099-12-31','ready',2,repeat('c',64)),
      (s8,'2c2f0d28-fa81-4305-8d4b-774ddde746ec','2099-12-31','ready',1,repeat('d',64));
    INSERT INTO public.map_villages(snapshot_id,village_id,tile_id,x,y,tribe,village_name,player_id,player_name,alliance_id,alliance_tag,population) VALUES
      (s11,972001,972001,10,10,2,'Kurucu Köyü',972001,'TestKurucu',0,'',100),
      (s11,972002,972002,11,11,2,'Üye Köyü',972002,'TestÜye',0,'',100),
      (s8,972003,972003,10,10,2,'Kurucu Diğer Dünya',972001,'TestKurucu',0,'',100);
    IF has_function_privilege('anon','public.grup_ordulari(uuid)','EXECUTE')
      OR has_function_privilege('anon','public.grup_ordusu_kaydet(uuid,bigint,jsonb)','EXECUTE')
    THEN RAISE EXCEPTION 'Anon RPC erişimi'; END IF;
END $$;
SET LOCAL ROLE authenticated;
DO $$
DECLARE a uuid:=current_setting('ahir.a')::uuid; m uuid:=current_setting('ahir.m')::uuid;
    g uuid:=current_setting('ahir.g')::uuid; other_g uuid:=current_setting('ahir.other_g')::uuid;
    member_id bigint; admin_id bigint; other_id bigint; private_id bigint;
    army jsonb:='{"kullanici_adi":"Test","koy_adi":"Test","x_koordinat":10,"y_koordinat":10,"irk":"Cermen","asker_verileri":{"Tokmak Sallayan":1}}';
BEGIN
    PERFORM set_config('request.jwt.claim.sub',a::text,true);
    PERFORM public.grup_harita_bagla(g,972001);
    PERFORM public.grup_harita_bagla(other_g,972001);
    admin_id:=public.grup_ordusu_kaydet(g,NULL,army);
    PERFORM public.grup_ordusu_paylasim_degistir(g,admin_id,true);
    other_id:=public.grup_ordusu_kaydet(other_g,NULL,army);
    INSERT INTO public.ordular(world_id,kullanici_adi,koy_adi,x_koordinat,y_koordinat,irk)
      VALUES('6e00bf4f-3c9a-47da-bda8-dd17646a942f','Test','Test',10,10,'Cermen') RETURNING id INTO private_id;
    PERFORM set_config('request.jwt.claim.sub',m::text,true);
    IF public.kisisel_pro_aktif() THEN RAISE EXCEPTION 'Ücretsiz üye bekleniyor'; END IF;
    PERFORM public.grup_harita_bagla(g,972002);
    member_id:=public.grup_ordusu_kaydet(g,NULL,army||jsonb_build_object('x_koordinat',11,'y_koordinat',11));
    IF public.grup_ordusu_kaydet(g,member_id,army || jsonb_build_object('koy_adi','Yeni','x_koordinat',11,'y_koordinat',11))<>member_id THEN
        RAISE EXCEPTION 'Ordu düzenleme yanlış kayıt döndürdü';
    END IF;
    PERFORM public.grup_ordusu_paylasim_degistir(g,member_id,true);
    IF NOT EXISTS(SELECT FROM public.grup_ordulari(g) WHERE id=member_id AND owner_id=m AND koy_adi='Üye Köyü')
      OR (SELECT count(*) FROM public.grup_ordulari(g))<>1
    THEN RAISE EXCEPTION 'Üye kendi ordusunu göremedi veya grup kaydı sızdı'; END IF;
    IF EXISTS(SELECT FROM public.grup_ordulari(other_g)) OR EXISTS(SELECT FROM public.ordular WHERE id=member_id)
    THEN RAISE EXCEPTION 'Grup kapsamı sızdı'; END IF;
    BEGIN
        PERFORM public.grup_ordusu_kaydet(g,admin_id,army);
        RAISE EXCEPTION 'Başka üyenin ordusu değiştirildi';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    BEGIN
        PERFORM public.grup_ordusu_kaydet(other_g,NULL,army);
        RAISE EXCEPTION 'Üye olmayan hesap ordu ekledi';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    BEGIN
        PERFORM public.grup_ordusu_kaydet(g,NULL,army || jsonb_build_object('owner_id',a));
        RAISE EXCEPTION 'İstemci sahiplik girdi';
    EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
    PERFORM set_config('request.jwt.claim.sub',a::text,true);
    IF (SELECT count(*) FROM public.grup_ordulari(g))<>2 OR
        EXISTS(SELECT FROM public.grup_ordulari(g) WHERE id IN (other_id,private_id))
    THEN RAISE EXCEPTION 'Planlayıcı liste kapsamı'; END IF;
    BEGIN
        PERFORM public.grup_ordusu_kaydet(g,member_id,army);
        RAISE EXCEPTION 'Planlayıcı başka hesabın ordusunu değiştirdi';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    PERFORM set_config('ahir.army',member_id::text,true);
END $$;
RESET ROLE;
DO $$
BEGIN
    IF (SELECT count(*) FROM public.ordu_gecmisi WHERE army_id=current_setting('ahir.army')::bigint
      AND owner_id=current_setting('ahir.m')::uuid AND group_id=current_setting('ahir.g')::uuid
      AND world_id='6e00bf4f-3c9a-47da-bda8-dd17646a942f' AND event_type IN ('insert','update'))<>2
    THEN RAISE EXCEPTION 'Geçmiş kapsamı'; END IF;
END $$;
INSERT INTO public.kullanici_paketleri(user_id,plan_code,source,starts_at,expires_at)
VALUES(current_setting('ahir.m')::uuid,'pro','test',now()-interval '1 hour',now()+interval '1 hour')
ON CONFLICT(user_id) DO UPDATE SET plan_code=excluded.plan_code,starts_at=excluded.starts_at,expires_at=excluded.expires_at;
SET LOCAL ROLE authenticated;
DO $$
BEGIN
    PERFORM set_config('request.jwt.claim.sub',current_setting('ahir.m'),true);
    IF (SELECT count(*) FROM public.grup_ordulari(current_setting('ahir.g')::uuid))<>1
    THEN RAISE EXCEPTION 'Kişisel Pro grup görünümünü genişletti'; END IF;
END $$;
RESET ROLE;
UPDATE public.grup_uyeleri SET role='manager',can_plan=true WHERE group_id=current_setting('ahir.g')::uuid AND user_id=current_setting('ahir.m')::uuid;
SET LOCAL ROLE authenticated;
DO $$
BEGIN
    IF (SELECT count(*) FROM public.grup_ordulari(current_setting('ahir.g')::uuid))<>2
    THEN RAISE EXCEPTION 'Yetkili Pro grup ordularını göremedi'; END IF;
END $$;
RESET ROLE;
DELETE FROM public.grup_uyeleri WHERE group_id=current_setting('ahir.g')::uuid AND user_id=current_setting('ahir.m')::uuid;
SET LOCAL ROLE authenticated;
DO $$
DECLARE g uuid:=current_setting('ahir.g')::uuid;
BEGIN
    PERFORM set_config('request.jwt.claim.sub',current_setting('ahir.m'),true);
    IF EXISTS(SELECT FROM public.grup_ordulari(g)) THEN RAISE EXCEPTION 'Eski üye erişimi'; END IF;
    PERFORM set_config('request.jwt.claim.sub',current_setting('ahir.a'),true);
    IF (SELECT count(*) FROM public.grup_ordulari(g))<>1 THEN RAISE EXCEPTION 'Ayrılan üyenin ordusu listelendi'; END IF;
END $$;
RESET ROLE;
UPDATE public.gruplar SET closed_at=now() WHERE id=current_setting('ahir.g')::uuid;
SET LOCAL ROLE authenticated;
DO $$
DECLARE g uuid:=current_setting('ahir.g')::uuid;
BEGIN
    IF EXISTS(SELECT FROM public.grup_ordulari(g)) THEN RAISE EXCEPTION 'Kapalı grup aktif listede'; END IF;
    BEGIN
        PERFORM public.grup_ordusu_kaydet(g,NULL,'{}');
        RAISE EXCEPTION 'Kapalı grupta yazma erişimi';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
UPDATE public.kullanici_paketleri SET starts_at=now()-interval '2 hours', expires_at=now()-interval '1 hour'
WHERE user_id=current_setting('ahir.a')::uuid;
SET LOCAL ROLE authenticated;
DO $$
DECLARE g uuid:=current_setting('ahir.other_g')::uuid;
BEGIN
    IF EXISTS(SELECT FROM public.grup_ordulari(g)) THEN RAISE EXCEPTION 'Aboneliği biten grup aktif listede'; END IF;
    BEGIN
        PERFORM public.grup_ordusu_kaydet(g,NULL,'{}');
        RAISE EXCEPTION 'Abonelik bitince yazma erişimi';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
ROLLBACK;
