BEGIN;
SET LOCAL lock_timeout='5s';
CREATE TABLE public.yagma_sifirlama (
 owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
 world_id uuid NOT NULL REFERENCES public.game_worlds(id),
 week_minute integer NOT NULL DEFAULT 0 CHECK (week_minute BETWEEN 0 AND 10079),
 PRIMARY KEY(owner_id,world_id)
);
ALTER TABLE public.yagma_sifirlama ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.yagma_sifirlama FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON public.yagma_sifirlama TO authenticated;
CREATE POLICY own_reset ON public.yagma_sifirlama FOR ALL TO authenticated
 USING (owner_id=(SELECT auth.uid())) WITH CHECK (owner_id=(SELECT auth.uid()));
NOTIFY pgrst,'reload schema';
COMMIT;
