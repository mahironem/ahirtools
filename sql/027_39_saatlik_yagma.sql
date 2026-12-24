BEGIN;
SET LOCAL lock_timeout='5s';
CREATE TABLE public.saatlik_yagma (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
 world_id uuid NOT NULL REFERENCES public.game_worlds(id),
 measured_at timestamptz NOT NULL CHECK (isfinite(measured_at) AND date_trunc('minute',measured_at)=measured_at),
 total bigint NOT NULL CHECK (total BETWEEN -999999999999 AND 999999999999),
 UNIQUE(owner_id,world_id,measured_at)
);
ALTER TABLE public.saatlik_yagma ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.saatlik_yagma FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,DELETE,UPDATE(measured_at,total) ON public.saatlik_yagma TO authenticated;
CREATE POLICY own_measurements ON public.saatlik_yagma FOR ALL TO authenticated
 USING (owner_id=(SELECT auth.uid())) WITH CHECK (owner_id=(SELECT auth.uid()) AND measured_at<=now());
NOTIFY pgrst,'reload schema';
COMMIT;
