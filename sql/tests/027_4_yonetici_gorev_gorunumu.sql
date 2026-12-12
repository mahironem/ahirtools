BEGIN;
DO $$
DECLARE a uuid; m uuid; g uuid; w uuid; s uuid:=gen_random_uuid();
BEGIN
  SELECT id INTO STRICT a FROM public.profiller WHERE rol='admin';
  SELECT p.id INTO STRICT m FROM public.profiller p JOIN auth.users u ON u.id=p.id
  WHERE u.email='testuye@ahirtools.com';
  SELECT id INTO STRICT g FROM public.gruplar
  WHERE name='Ekip Ruhu Deneme' AND owner_id=a AND closed_at IS NULL;
  SELECT world_id INTO STRICT w FROM public.gruplar WHERE id=g;
  IF NOT EXISTS (SELECT 1 FROM public.grup_uyeleri WHERE group_id=g AND user_id=m AND NOT can_plan)
    OR NOT EXISTS (SELECT 1 FROM public.operasyonlar WHERE group_id=g AND atanan_uye_id=m)
  THEN RAISE EXCEPTION 'İki hesaplı test verisi eksik'; END IF;
  PERFORM set_config('ahir.a',a::text,true);
  PERFORM set_config('ahir.m',m::text,true);
  PERFORM set_config('ahir.g',g::text,true);
  INSERT INTO public.map_snapshots(id,world_id,snapshot_date,status,village_count,source_sha256) VALUES(s,w,'2099-12-31','ready',1,repeat('f',64));
  INSERT INTO public.map_villages(snapshot_id,village_id,tile_id,x,y,tribe,village_name,player_id,player_name,alliance_id,alliance_tag,population)
    VALUES(s,974001,974001,1,1,1,'Planlayıcı test köyü',974001,'Yetki testi',0,'',100);
  IF has_function_privilege('anon','public.grup_gorevleri_yetkili(uuid)','EXECUTE') THEN
    RAISE EXCEPTION 'Anon yönetici görevlerine erişiyor';
  END IF;
END $$;
SET LOCAL ROLE authenticated;
DO $$
DECLARE a uuid:=current_setting('ahir.a')::uuid;
        m uuid:=current_setting('ahir.m')::uuid;
        g uuid:=current_setting('ahir.g')::uuid;
        payload jsonb:=jsonb_build_object(
          'saldiran_oyuncu','Yetki testi','saldiran_koordinat','(1|1)',
          'hedef_oyuncu','Yönetici görevi','hedef_koordinat','(2|2)',
          'saldiri_turu','Test','asker_hizi','1','sure','1',
          'cikis_saati',now(),'varis_saati',now()+interval '1 hour');
BEGIN
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  IF EXISTS (SELECT 1 FROM public.grup_gorevleri_yetkili(g))
    OR public.grup_planlama_hakki(g) THEN
    RAISE EXCEPTION 'Yetkisiz üye tüm görevleri görüyor';
  END IF;
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  PERFORM public.grup_harita_bagla(g,974001);
  PERFORM public.grup_ordusu_paylasim_degistir(g,public.grup_ordusu_kaydet(g,NULL,jsonb_build_object('kullanici_adi','x','koy_adi','x','x_koordinat',1,'y_koordinat',1,'irk','Roma','asker_verileri',jsonb_build_object('Emperyan',1))),true);
  PERFORM public.grup_gorevi_olustur(g,a,payload);
  IF (SELECT count(*) FROM public.grup_gorevleri_yetkili(g)) < 2 THEN
    RAISE EXCEPTION 'Kurucu tüm görevleri görmüyor';
  END IF;
  PERFORM public.grup_planlama_izni_ver(g,m,true);
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  IF NOT public.grup_planlama_hakki(g)
    OR (SELECT count(*) FROM public.grup_gorevleri_yetkili(g)) <= (SELECT count(*) FROM public.grup_gorevlerim(g))
    OR NOT EXISTS (SELECT 1 FROM public.grup_gorevlerim(g)) THEN
    RAISE EXCEPTION 'Ücretsiz yönetici tüm görevleri ve kendi atanmış görevlerini ayrı göremedi';
  END IF;
  IF EXISTS (SELECT 1 FROM public.grup_gorevleri_yetkili(gen_random_uuid())) THEN
    RAISE EXCEPTION 'Diğer grup görevleri açıldı';
  END IF;
END $$;
RESET ROLE;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.grup_uyeleri
    WHERE group_id=current_setting('ahir.g')::uuid
      AND user_id=current_setting('ahir.m')::uuid
      AND role='manager' AND can_plan AND delegated_plan) THEN
    RAISE EXCEPTION 'Ücretsiz yönetici ataması saklanmadı';
  END IF;
END $$;
INSERT INTO public.kullanici_paketleri(user_id,plan_code,source,starts_at,expires_at)
VALUES(current_setting('ahir.m')::uuid,'pro','test',now()-interval '1 day',now()+interval '1 day')
ON CONFLICT(user_id) DO UPDATE SET plan_code=excluded.plan_code,
  starts_at=excluded.starts_at, expires_at=excluded.expires_at;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.grup_uyeleri
    WHERE group_id=current_setting('ahir.g')::uuid
      AND user_id=current_setting('ahir.m')::uuid AND can_plan AND NOT delegated_plan) THEN
    RAISE EXCEPTION 'Pro üyelik ücretsiz kota işaretini temizlemedi';
  END IF;
END $$;
SET LOCAL ROLE authenticated;
DO $$
DECLARE a uuid:=current_setting('ahir.a')::uuid;
        m uuid:=current_setting('ahir.m')::uuid;
        g uuid:=current_setting('ahir.g')::uuid;
BEGIN
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  IF NOT public.grup_planlama_hakki(g) THEN
    RAISE EXCEPTION 'Pro yönetici yetkisini kaybetti';
  END IF;
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  PERFORM public.grup_planlama_izni_ver(g,m,false);
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  IF public.grup_planlama_hakki(g)
    OR EXISTS (SELECT 1 FROM public.grup_gorevleri_yetkili(g))
    OR NOT EXISTS (SELECT 1 FROM public.grup_gorevlerim(g)) THEN
    RAISE EXCEPTION 'Yetki geri alma görev ayrımını bozdu';
  END IF;
END $$;
RESET ROLE;
UPDATE public.uyelik_paketleri SET delegated_planner_limit=0 WHERE code='team_pro';
SET LOCAL ROLE authenticated;
DO $$
DECLARE a uuid:=current_setting('ahir.a')::uuid;
        m uuid:=current_setting('ahir.m')::uuid;
        g uuid:=current_setting('ahir.g')::uuid;
BEGIN
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  -- A Pro member may receive manager access even with no free seats.
  PERFORM public.grup_planlama_izni_ver(g,m,true);
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  IF NOT public.grup_planlama_hakki(g) THEN
    RAISE EXCEPTION 'Pro yönetici ücretsiz kotayı tüketmemeli';
  END IF;
END $$;
RESET ROLE;
UPDATE public.kullanici_paketleri SET plan_code='free'
WHERE user_id=current_setting('ahir.m')::uuid;
SET LOCAL ROLE authenticated;
DO $$
DECLARE a uuid:=current_setting('ahir.a')::uuid;
        m uuid:=current_setting('ahir.m')::uuid;
        g uuid:=current_setting('ahir.g')::uuid;
BEGIN
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  BEGIN
    PERFORM public.grup_planlama_izni_ver(g,m,true);
    RAISE EXCEPTION 'Sıfır ücretsiz kotada yetki kabul edildi';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
    WHEN raise_exception THEN
      IF SQLERRM <> 'Ek planlama kontenjanı dolu.' THEN RAISE; END IF;
  END;
END $$;
ROLLBACK;
