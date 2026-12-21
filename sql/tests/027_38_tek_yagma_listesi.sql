BEGIN;
DO $$
DECLARE u uuid; w uuid; other_user uuid;
BEGIN
 SELECT a.id,g.id INTO u,w FROM auth.users a CROSS JOIN public.game_worlds g
 WHERE g.status='active' AND NOT EXISTS (
   SELECT 1 FROM public.yagma_listeleri y WHERE y.owner_id=a.id AND y.world_id=g.id
 ) LIMIT 1;
 SELECT id INTO other_user FROM auth.users WHERE id<>u LIMIT 1;
 IF u IS NULL OR other_user IS NULL THEN RAISE EXCEPTION 'missing fixtures'; END IF;
 PERFORM set_config('request.jwt.claim.sub',u::text,true);
 PERFORM set_config('test.world',w::text,true);
 PERFORM set_config('test.other',other_user::text,true);
END $$;
SET LOCAL ROLE authenticated;
DO $$
DECLARE w uuid:=current_setting('test.world')::uuid; rec public.yagma_listeleri; changed public.yagma_listeleri;
BEGIN
 INSERT INTO public.yagma_listeleri(world_id,name) VALUES(w,'__fixture__') RETURNING * INTO rec;
 BEGIN
   INSERT INTO public.yagma_listeleri(world_id,name) VALUES(w,'__another__');
   RAISE EXCEPTION 'duplicate allowed';
 EXCEPTION WHEN unique_violation THEN NULL; END;
 UPDATE public.yagma_listeleri SET villages='[{"village_id":1}]'
 WHERE id=rec.id AND updated_at=rec.updated_at RETURNING * INTO changed;
 IF NOT FOUND OR changed.id<>rec.id OR changed.updated_at<=rec.updated_at
    OR jsonb_array_length(changed.villages)<>1 THEN RAISE EXCEPTION 'update failed'; END IF;
 UPDATE public.yagma_listeleri SET villages='[]' WHERE id=rec.id AND updated_at=rec.updated_at;
 IF FOUND THEN RAISE EXCEPTION 'stale overwrite'; END IF;
 PERFORM set_config('request.jwt.claim.sub',current_setting('test.other'),true);
 IF EXISTS(SELECT 1 FROM public.yagma_listeleri WHERE id=rec.id) THEN RAISE EXCEPTION 'foreign read'; END IF;
 UPDATE public.yagma_listeleri SET villages='[]' WHERE id=rec.id;
 IF FOUND THEN RAISE EXCEPTION 'foreign update'; END IF;
END $$;
ROLLBACK;
