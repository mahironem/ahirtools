BEGIN;
SET LOCAL lock_timeout='5s';
CREATE TABLE public.grup_kahramanlari (
 group_id uuid NOT NULL,
 user_id uuid NOT NULL DEFAULT auth.uid(),
 boots smallint NOT NULL DEFAULT 0 CHECK (boots IN (0,25,50,75)),
 standard smallint NOT NULL DEFAULT 0 CHECK (standard IN (0,15,20,25)),
 PRIMARY KEY(group_id,user_id),
 FOREIGN KEY(group_id,user_id) REFERENCES public.grup_uyeleri(group_id,user_id) ON DELETE CASCADE
);
ALTER TABLE public.grup_kahramanlari ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.grup_kahramanlari FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON public.grup_kahramanlari TO authenticated;
CREATE POLICY kendi_kahramanim ON public.grup_kahramanlari FOR ALL TO authenticated
 USING (user_id=auth.uid() AND group_id IN (SELECT e.group_id FROM public.ekiplerim() e))
 WITH CHECK (user_id=auth.uid() AND group_id IN (SELECT e.group_id FROM public.ekiplerim() e));

-- Only augment the planner's existing visible rows. Never write to army data.
CREATE FUNCTION public.grup_savunma_ordulari(p_grup uuid)
RETURNS SETOF public.ordular LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT jsonb_populate_record(o,jsonb_build_object('asker_verileri',
   coalesce(o.asker_verileri::jsonb,'{}'::jsonb) ||
   jsonb_build_object('_hero_boots',coalesce(h.boots,0),'_hero_standard',coalesce(h.standard,0))))
 FROM public.grup_ordulari(p_grup) o
 LEFT JOIN public.grup_kahramanlari h ON h.group_id=o.group_id AND h.user_id=o.owner_id
 WHERE o.group_id=p_grup AND o.ekip_paylasimi
 AND EXISTS(SELECT FROM public.ekiplerim() e WHERE e.group_id=p_grup AND e.can_plan)
 ORDER BY o.id DESC
$$;
REVOKE ALL ON FUNCTION public.grup_savunma_ordulari(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_savunma_ordulari(uuid) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
