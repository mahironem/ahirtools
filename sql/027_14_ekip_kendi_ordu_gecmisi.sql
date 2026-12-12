-- A group member can inspect their own army history; planner roles never widen this view.
BEGIN;
SET LOCAL lock_timeout='5s';

CREATE OR REPLACE FUNCTION public.grup_kendi_ordu_gecmisi(p_grup uuid)
RETURNS TABLE(
  id bigint,
  army_id bigint,
  player_name text,
  event_type text,
  recorded_at timestamptz,
  snapshot jsonb
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT h.id,h.army_id,h.player_name,h.event_type,h.recorded_at,h.snapshot
  FROM public.ordu_gecmisi h
  JOIN public.gruplar g ON (g.id,g.world_id)=(h.group_id,h.world_id)
  JOIN public.grup_uyeleri viewer ON viewer.group_id=g.id AND viewer.user_id=auth.uid()
  JOIN public.game_worlds w ON w.id=g.world_id
  JOIN public.kullanici_paketleri k ON k.user_id=g.owner_id
  JOIN public.uyelik_paketleri plan ON plan.code=k.plan_code
  WHERE g.id=p_grup
    AND g.closed_at IS NULL
    AND h.owner_id=auth.uid()
    AND w.status='active' AND w.sync_enabled AND w.map_radius=200
    AND plan.group_limit>0
    AND k.starts_at<=statement_timestamp()
    AND statement_timestamp()<k.expires_at
  ORDER BY h.recorded_at DESC,h.id DESC;
$$;

REVOKE ALL ON FUNCTION public.grup_kendi_ordu_gecmisi(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_kendi_ordu_gecmisi(uuid) TO authenticated;

COMMIT;
