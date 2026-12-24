BEGIN;
DO $$ DECLARE f record; BEGIN
 IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.grup_kahramanlari'::regclass)
 OR has_table_privilege('anon','public.grup_kahramanlari','SELECT')
 OR has_function_privilege('anon','public.grup_savunma_ordulari(uuid)','EXECUTE') THEN RAISE EXCEPTION 'unsafe grants'; END IF;
 SELECT g.id,g.owner_id,u.user_id INTO STRICT f FROM public.gruplar g
 JOIN public.grup_uyeleri u ON u.group_id=g.id AND u.user_id<>g.owner_id AND NOT u.can_plan
 JOIN public.ordular o ON o.group_id=g.id AND o.owner_id=u.user_id AND o.ekip_paylasimi
 WHERE g.closed_at IS NULL LIMIT 1;
 PERFORM set_config('test.g',f.id::text,true);
 PERFORM set_config('test.manager',f.owner_id::text,true);
 PERFORM set_config('test.member',f.user_id::text,true);
END $$;
SET LOCAL ROLE authenticated;
DO $$ DECLARE
 g uuid:=current_setting('test.g')::uuid;
 m uuid:=current_setting('test.member')::uuid;
 a uuid:=current_setting('test.manager')::uuid;
BEGIN
 PERFORM set_config('request.jwt.claim.sub',m::text,true);
 INSERT INTO public.grup_kahramanlari(group_id,user_id,boots,standard) VALUES(g,m,25,15)
 ON CONFLICT(group_id,user_id) DO UPDATE SET boots=25,standard=15;
 INSERT INTO public.grup_kahramanlari(group_id,user_id,boots,standard) VALUES(g,m,75,20)
 ON CONFLICT(group_id,user_id) DO UPDATE SET group_id=excluded.group_id,user_id=excluded.user_id,boots=excluded.boots,standard=excluded.standard;
 IF NOT EXISTS(SELECT FROM public.grup_kahramanlari WHERE group_id=g AND boots=75 AND standard=20) THEN RAISE EXCEPTION 'own read'; END IF;
 IF EXISTS(SELECT FROM public.grup_savunma_ordulari(g)) THEN RAISE EXCEPTION 'unauthorized planning'; END IF;
 BEGIN
 INSERT INTO public.grup_kahramanlari(group_id,user_id) VALUES(g,a);
 RAISE EXCEPTION 'forge';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM set_config('request.jwt.claim.sub',a::text,true);
 IF EXISTS(SELECT FROM public.grup_kahramanlari WHERE user_id=m) THEN RAISE EXCEPTION 'direct read'; END IF;
 UPDATE public.grup_kahramanlari SET boots=50 WHERE user_id=m;
 IF FOUND THEN RAISE EXCEPTION 'cross update'; END IF;
 IF NOT EXISTS(SELECT FROM public.grup_savunma_ordulari(g) WHERE owner_id=m AND asker_verileri->>'_hero_boots'='75' AND asker_verileri->>'_hero_standard'='20') THEN RAISE EXCEPTION 'defaults'; END IF;
 IF EXISTS(SELECT FROM public.grup_savunma_ordulari(g) WHERE group_id<>g OR NOT ekip_paylasimi) THEN RAISE EXCEPTION 'visibility'; END IF;
END $$;
ROLLBACK;
