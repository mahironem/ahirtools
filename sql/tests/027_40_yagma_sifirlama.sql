BEGIN;
DO $$ BEGIN
 IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.yagma_sifirlama'::regclass)
 OR has_table_privilege('anon','public.yagma_sifirlama','SELECT') THEN RAISE EXCEPTION 'unsafe grants'; END IF;
 PERFORM set_config('test.world',(SELECT id::text FROM public.game_worlds WHERE status='active' LIMIT 1),true);
 PERFORM set_config('test.owner',(SELECT id::text FROM auth.users ORDER BY id LIMIT 1),true);
 PERFORM set_config('test.other',(SELECT id::text FROM auth.users ORDER BY id OFFSET 1 LIMIT 1),true);
END $$;
SET LOCAL ROLE authenticated;
DO $$ DECLARE
 a uuid:=current_setting('test.owner')::uuid;
 w uuid;
BEGIN
 PERFORM set_config('request.jwt.claim.sub',a::text,true);
 w:=current_setting('test.world')::uuid;
 INSERT INTO public.yagma_sifirlama(world_id,week_minute) VALUES(w,0)
 ON CONFLICT(owner_id,world_id) DO UPDATE SET week_minute=0;
 INSERT INTO public.yagma_sifirlama(owner_id,world_id,week_minute) VALUES(a,w,180)
 ON CONFLICT(owner_id,world_id) DO UPDATE SET week_minute=excluded.week_minute;
 IF NOT EXISTS(SELECT FROM public.yagma_sifirlama WHERE world_id=w AND week_minute=180) THEN RAISE EXCEPTION 'owner'; END IF;
 PERFORM set_config('request.jwt.claim.sub',current_setting('test.other'),true);
 IF EXISTS(SELECT FROM public.yagma_sifirlama WHERE owner_id=a) THEN RAISE EXCEPTION 'read'; END IF;
 UPDATE public.yagma_sifirlama SET week_minute=0 WHERE owner_id=a;
 IF FOUND THEN RAISE EXCEPTION 'update'; END IF;
 BEGIN
 INSERT INTO public.yagma_sifirlama(owner_id,world_id) VALUES(a,w);
 RAISE EXCEPTION 'forge';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
ROLLBACK;
