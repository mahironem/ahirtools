BEGIN;
SET LOCAL lock_timeout = '5s';
LOCK TABLE public.yagma_listeleri IN ACCESS EXCLUSIVE MODE;
DO $$
BEGIN
 IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.yagma_listeleri'::regclass)
    OR EXISTS (SELECT 1 FROM public.yagma_listeleri GROUP BY owner_id,world_id HAVING count(*)>1)
 THEN RAISE EXCEPTION 'Check RLS and existing lists before migration'; END IF;
END $$;
ALTER TABLE public.yagma_listeleri
 ADD CONSTRAINT yagma_owner_world_unique UNIQUE (owner_id,world_id),
 DROP CONSTRAINT yagma_listeleri_owner_id_world_id_name_key;
CREATE FUNCTION public.yagma_touch_updated_at() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
BEGIN
 NEW.updated_at := clock_timestamp();
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.yagma_touch_updated_at() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER yagma_touch BEFORE UPDATE ON public.yagma_listeleri
FOR EACH ROW EXECUTE FUNCTION public.yagma_touch_updated_at();
NOTIFY pgrst,'reload schema';
COMMIT;
