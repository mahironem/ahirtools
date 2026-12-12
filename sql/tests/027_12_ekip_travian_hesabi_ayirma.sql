-- Member self unlink retains army/task history and disables planner sharing.
BEGIN;
DO $$
DECLARE a uuid; m uuid; g uuid:=gen_random_uuid(); w uuid:='6e00bf4f-3c9a-47da-bda8-dd17646a942f'; s uuid:=gen_random_uuid();
BEGIN
  SELECT id INTO STRICT a FROM public.profiller WHERE rol='admin';
  SELECT p.id INTO STRICT m FROM public.profiller p JOIN auth.users u ON u.id=p.id WHERE u.email='testuye@ahirtools.com';
  INSERT INTO public.gruplar(id,owner_id,world_id,name) VALUES(g,a,w,'027.12 Travian hesabı ayırma');
  INSERT INTO public.grup_uyeleri(group_id,user_id,role,can_plan) VALUES(g,a,'manager',true),(g,m,'member',false);
  INSERT INTO public.map_snapshots(id,world_id,snapshot_date,status,village_count,source_sha256) VALUES(s,w,'9999-12-31','ready',1,repeat('f',64));
  INSERT INTO public.map_villages(snapshot_id,village_id,tile_id,x,y,tribe,village_name,player_id,player_name,alliance_id,alliance_tag,population)
    VALUES(s,991012,991012,10,10,1,'Test Köy',991012,'AyirmaTest',0,'',100);
  PERFORM set_config('ahir.g',g::text,true); PERFORM set_config('ahir.a',a::text,true); PERFORM set_config('ahir.m',m::text,true);
END $$;

SET LOCAL ROLE authenticated;
DO $$
DECLARE g uuid:=current_setting('ahir.g')::uuid; a uuid:=current_setting('ahir.a')::uuid; m uuid:=current_setting('ahir.m')::uuid; army_id bigint;
BEGIN
  IF has_function_privilege('anon','public.grup_harita_baglantimi_kaldir(uuid)','EXECUTE') THEN RAISE EXCEPTION 'Anon hesap ayırma yetkisi alamamalı'; END IF;
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  PERFORM public.grup_harita_bagla(g,991012);
  army_id:=public.grup_ordusu_kaydet(g,NULL,jsonb_build_object('kullanici_adi','x','koy_adi','Test Köy','x_koordinat',10,'y_koordinat',10,'irk','Roma','asker_verileri',jsonb_build_object('Emperyan',10)));
  PERFORM public.grup_ordusu_paylasim_degistir(g,army_id,true);
  PERFORM public.grup_harita_baglantimi_kaldir(g);
  IF EXISTS(SELECT FROM public.grup_harita_baglantim(g)) THEN RAISE EXCEPTION 'Kullanıcının eşleşmesi kaldırılmadı'; END IF;
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  IF EXISTS(SELECT FROM public.grup_ordulari(g) WHERE id=army_id) THEN RAISE EXCEPTION 'Ayırma sonrası eski ordu planlayıcıya açık kaldı'; END IF;
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  IF NOT EXISTS(SELECT FROM public.grup_ordularim(g) WHERE id=army_id) THEN RAISE EXCEPTION 'Ordu kaydı korunmadı'; END IF;
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  BEGIN PERFORM public.grup_harita_baglantimi_kaldir(g); RAISE EXCEPTION 'Yöneticinin üye hesabını kullanıcı adına ayırmasına izin verilmemeli';
    EXCEPTION WHEN no_data_found THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
