BEGIN;
SET LOCAL lock_timeout='5s';
CREATE TABLE public.yagma_listeleri (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
 world_id uuid NOT NULL REFERENCES public.game_worlds(id),
 name text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 100),
 villages jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(villages)='array' AND jsonb_array_length(villages)<=10000),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (owner_id,world_id,name)
);
ALTER TABLE public.yagma_listeleri ENABLE ROW LEVEL SECURITY;
CREATE POLICY yagma_kendi ON public.yagma_listeleri FOR ALL TO authenticated USING (owner_id=auth.uid()) WITH CHECK (owner_id=auth.uid());
REVOKE ALL ON public.yagma_listeleri FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.yagma_listeleri TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
