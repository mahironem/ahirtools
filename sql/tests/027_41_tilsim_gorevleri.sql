-- Test only, requires a non-founder with a linked, shared attack army.
BEGIN;
DO $$ DECLARE f record; BEGIN
 SELECT g.id,g.owner_id,o.owner_id AS member INTO STRICT f
 FROM public.gruplar g JOIN public.ordular o ON o.group_id=g.id
 JOIN public.grup_harita_oyuncu_baglantilari b ON b.group_id=g.id AND b.user_id=o.owner_id AND b.player_id=o.map_player_id
 WHERE g.closed_at IS NULL AND g.owner_id<>o.owner_id AND o.ekip_paylasimi
 AND coalesce(o.ekip_yonetici_saldiri,o.ekip_uye_saldiri,o.ekip_auto_saldiri)
 LIMIT 1;
 PERFORM set_config('test.g',f.id::text,true),set_config('test.m',f.member::text,true),set_config('test.a',f.owner_id::text,true);
END $$;
SET LOCAL ROLE authenticated;
DO $$ DECLARE
 g uuid:=current_setting('test.g')::uuid;
 m uuid:=current_setting('test.m')::uuid;
 a uuid:=current_setting('test.a')::uuid;
 army record; ids bigint[]; batch uuid; payload jsonb;
BEGIN
 PERFORM set_config('request.jwt.claim.sub',a::text,true);
 SELECT * INTO STRICT army FROM public.grup_savunma_ordulari(g) WHERE owner_id=m
 AND coalesce(ekip_yonetici_saldiri,ekip_uye_saldiri,ekip_auto_saldiri) LIMIT 1;
 payload:=jsonb_build_array(jsonb_build_object('atanan_uye_id',m,'gorev',jsonb_build_object(
 'saldiran_oyuncu',army.kullanici_adi,'saldiran_koordinat',format('(%s|%s)',army.x_koordinat,army.y_koordinat),
 'hedef_oyuncu','Eşsiz titan çizmesi','hedef_koordinat','(-35|-16)','saldiri_turu','Tılsım',
 'asker_hizi','3','papuc','%75','tilsim','1x','turnuva_yeri',20,'saldiri_sayisi',1,
 'sure','2:00:00','cikis_saati',now(),'varis_saati',now()+interval '2 hours','oyuncu_notu','Hız · Eşsiz · Kahramanla saldırı')));
 ids:=public.grup_plani_kaydet(g,'Test · Tılsım',payload);
 SELECT plan_id INTO STRICT batch FROM public.grup_gorevleri_yetkili(g) WHERE id=ANY(ids) AND atanan_uye_id=m;
 IF EXISTS(SELECT FROM public.grup_gorevlerim(g) WHERE id=ANY(ids)) THEN RAISE EXCEPTION 'manager inbox leak'; END IF;
 PERFORM set_config('request.jwt.claim.sub',m::text,true);
 IF NOT EXISTS(SELECT FROM public.grup_gorevlerim(g) WHERE id=ANY(ids) AND plan_id=batch AND saldiri_turu='Tılsım'
 AND hedef_oyuncu='Eşsiz titan çizmesi' AND hedef_koordinat='(-35|-16)' AND varis_saati-cikis_saati=interval '2 hours') THEN RAISE EXCEPTION 'member inbox'; END IF;
 IF NOT public.grup_planlama_hakki(g) THEN
   BEGIN
     PERFORM public.grup_plani_kaydet(g,'Unauthorized',payload);
     RAISE EXCEPTION 'unauthorized publish';
   EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 END IF;
 PERFORM set_config('request.jwt.claim.sub',a::text,true);
 PERFORM public.grup_plani_iptal(g,batch);
 PERFORM set_config('request.jwt.claim.sub',m::text,true);
 IF EXISTS(SELECT FROM public.grup_gorevlerim(g) WHERE id=ANY(ids)) THEN RAISE EXCEPTION 'cancel failed'; END IF;
END $$;
ROLLBACK;
