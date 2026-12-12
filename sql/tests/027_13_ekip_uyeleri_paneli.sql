-- Roster summary is group-scoped, aggregate-only and visible only to members.
BEGIN;
DO $$
DECLARE a uuid; m uuid; outsider uuid; g uuid:=gen_random_uuid();
  w uuid:='6e00bf4f-3c9a-47da-bda8-dd17646a942f'; s uuid:=gen_random_uuid();
BEGIN
  SELECT id INTO STRICT a FROM public.profiller WHERE rol='admin';
  SELECT p.id INTO STRICT m FROM public.profiller p JOIN auth.users u ON u.id=p.id WHERE u.email='testuye@ahirtools.com';
  SELECT p.id INTO STRICT outsider FROM public.profiller p JOIN auth.users u ON u.id=p.id WHERE u.email='test2@ahirtools.com';
  INSERT INTO public.gruplar(id,owner_id,world_id,name) VALUES(g,a,w,'027.13 Üye paneli');
  INSERT INTO public.grup_uyeleri(group_id,user_id,role,can_plan) VALUES(g,a,'manager',true),(g,m,'member',false);
  INSERT INTO public.map_snapshots(id,world_id,snapshot_date,status,village_count,source_sha256)
    VALUES(s,w,'9999-12-30','ready',3,repeat('d',64));
  INSERT INTO public.map_villages(snapshot_id,village_id,tile_id,x,y,tribe,village_name,player_id,player_name,alliance_id,alliance_tag,population) VALUES
    (s,991130,991130,10,10,3,'Üye Köy 1',991130,'PanelOyuncusu',0,'TEST',120),
    (s,991131,991131,11,10,3,'Üye Köy 2',991130,'PanelOyuncusu',0,'TEST',80),
    (s,991132,991132,12,10,2,'Başka Oyuncu',991132,'BaskaOyuncu',0,'',55);
  INSERT INTO public.grup_harita_oyuncu_baglantilari(group_id,user_id,player_id,player_name)
    VALUES(g,m,991130,'PanelOyuncusu');
  PERFORM set_config('ahir.g',g::text,true); PERFORM set_config('ahir.a',a::text,true);
  PERFORM set_config('ahir.m',m::text,true); PERFORM set_config('ahir.outsider',outsider::text,true);
END $$;

SET LOCAL ROLE authenticated;
DO $$
DECLARE g uuid:=current_setting('ahir.g')::uuid; a uuid:=current_setting('ahir.a')::uuid;
  m uuid:=current_setting('ahir.m')::uuid; outsider uuid:=current_setting('ahir.outsider')::uuid;
  r record;
BEGIN
  IF has_function_privilege('anon','public.grup_uyeleri_paneli(uuid)','EXECUTE') THEN RAISE EXCEPTION 'Anon erişimi açık'; END IF;
  PERFORM set_config('request.jwt.claim.sub',m::text,true);
  SELECT * INTO STRICT r FROM public.grup_uyeleri_paneli(g) WHERE user_id=m;
  IF r.player_name<>'PanelOyuncusu' OR r.total_population<>200 OR r.village_count<>2
    OR r.tribe<>3 OR r.alliance_tag<>'TEST' OR r.is_founder THEN RAISE EXCEPTION 'Üye harita özeti hatalı'; END IF;
  IF (SELECT count(*) FROM public.grup_uyeleri_paneli(g))<>2 THEN RAISE EXCEPTION 'Grup kadrosu eksik'; END IF;
  PERFORM set_config('request.jwt.claim.sub',a::text,true);
  SELECT * INTO STRICT r FROM public.grup_uyeleri_paneli(g) WHERE user_id=a;
  IF NOT r.is_founder OR r.village_count<>0 OR r.total_population<>0 THEN RAISE EXCEPTION 'Kurucu/boş eşleşme özeti hatalı'; END IF;
  PERFORM set_config('request.jwt.claim.sub',outsider::text,true);
  IF EXISTS(SELECT FROM public.grup_uyeleri_paneli(g)) THEN RAISE EXCEPTION 'Grup dışı hesap kadroyu görebildi'; END IF;
END $$;
RESET ROLE;
ROLLBACK;
