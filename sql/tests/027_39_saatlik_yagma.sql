BEGIN;
DO $$ BEGIN
 IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.saatlik_yagma'::regclass)
 OR has_table_privilege('anon','public.saatlik_yagma','SELECT') THEN RAISE EXCEPTION 'unsafe grants'; END IF;
 PERFORM set_config('test.owner',(SELECT id::text FROM auth.users ORDER BY id LIMIT 1),true);
 PERFORM set_config('test.other',(SELECT id::text FROM auth.users ORDER BY id OFFSET 1 LIMIT 1),true);
 PERFORM set_config('test.world',(SELECT id::text FROM public.game_worlds WHERE status='active' LIMIT 1),true);
 PERFORM set_config('test.row',gen_random_uuid()::text,true);
END $$;
SET LOCAL ROLE authenticated;
DO $$ DECLARE
 r uuid:=current_setting('test.row')::uuid;
 w uuid:=current_setting('test.world')::uuid;
BEGIN
 PERFORM set_config('request.jwt.claim.sub',current_setting('test.owner'),true);
 INSERT INTO public.saatlik_yagma(id,world_id,measured_at,total) VALUES(r,w,'2000-01-01 00:00Z',100000);
 UPDATE public.saatlik_yagma SET total=145000 WHERE id=r;
 IF NOT EXISTS(SELECT FROM public.saatlik_yagma WHERE id=r AND total=145000) THEN RAISE EXCEPTION 'owner'; END IF;
 PERFORM set_config('request.jwt.claim.sub',current_setting('test.other'),true);
 IF EXISTS(SELECT FROM public.saatlik_yagma WHERE id=r) THEN RAISE EXCEPTION 'read'; END IF;
 UPDATE public.saatlik_yagma SET total=0 WHERE id=r;
 IF FOUND THEN RAISE EXCEPTION 'update'; END IF;
 DELETE FROM public.saatlik_yagma WHERE id=r;
 IF FOUND THEN RAISE EXCEPTION 'delete'; END IF;
 BEGIN
 INSERT INTO public.saatlik_yagma(owner_id,world_id,measured_at,total) VALUES(current_setting('test.owner')::uuid,w,'2000-01-01 00:01Z',0);
 RAISE EXCEPTION 'forge';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM set_config('request.jwt.claim.sub',current_setting('test.owner'),true);
 DELETE FROM public.saatlik_yagma WHERE id=r;
 IF NOT FOUND THEN RAISE EXCEPTION 'owner delete'; END IF;
END $$;
ROLLBACK;
