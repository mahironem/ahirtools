BEGIN;
SELECT set_config('test.owner', (SELECT id::text FROM auth.users ORDER BY id LIMIT 1), true), set_config('test.other', (SELECT id::text FROM auth.users ORDER BY id OFFSET 1 LIMIT 1), true), set_config('test.world', (SELECT id::text FROM public.game_worlds WHERE status='active' LIMIT 1), true);
DO $$ BEGIN IF current_setting('test.owner',true) IS NULL OR current_setting('test.other',true) IS NULL OR current_setting('test.world',true) IS NULL THEN RAISE EXCEPTION 'test fixtures missing'; END IF; END $$;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub',current_setting('test.owner'),true);
INSERT INTO public.yagma_listeleri(world_id,name) VALUES (current_setting('test.world')::uuid,'__rollback_ownership_test__');
DO $$ BEGIN IF (SELECT count(*) FROM public.yagma_listeleri WHERE name='__rollback_ownership_test__') <> 1 THEN RAISE EXCEPTION 'owner cannot read'; END IF; END $$;
SELECT set_config('request.jwt.claim.sub',current_setting('test.other'),true);
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM public.yagma_listeleri WHERE name='__rollback_ownership_test__') THEN RAISE EXCEPTION 'cross user read'; END IF;
 UPDATE public.yagma_listeleri SET name='__rollback_changed__' WHERE name='__rollback_ownership_test__'; IF FOUND THEN RAISE EXCEPTION 'cross user update'; END IF;
 DELETE FROM public.yagma_listeleri WHERE name='__rollback_ownership_test__'; IF FOUND THEN RAISE EXCEPTION 'cross user delete'; END IF;
 BEGIN INSERT INTO public.yagma_listeleri(owner_id,world_id,name) VALUES (current_setting('test.owner')::uuid,current_setting('test.world')::uuid,'__rollback_forged__'); RAISE EXCEPTION 'forged owner allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'ownership tests passed and rolled back' AS result;
