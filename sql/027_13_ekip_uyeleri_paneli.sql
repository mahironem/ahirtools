BEGIN;
SET LOCAL lock_timeout='5s';

-- Group members can view only the roster summary of a group they belong to.
-- Map figures are aggregated from the latest ready snapshot; no army data is exposed.
CREATE OR REPLACE FUNCTION public.grup_uyeleri_paneli(p_grup uuid)
RETURNS TABLE(
  user_id uuid,
  kullanici_adi text,
  player_name text,
  total_population bigint,
  village_count integer,
  tribe smallint,
  alliance_tag text,
  plan_code text,
  can_plan boolean,
  delegated_plan boolean,
  is_founder boolean,
  snapshot_date date
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  WITH group_context AS (
    SELECT g.id,g.world_id,g.owner_id,
      (SELECT s.id FROM public.map_snapshots s
       WHERE s.world_id=g.world_id AND s.status='ready'
       ORDER BY s.snapshot_date DESC,s.fetched_at DESC LIMIT 1) AS snapshot_id,
      (SELECT s.snapshot_date FROM public.map_snapshots s
       WHERE s.world_id=g.world_id AND s.status='ready'
       ORDER BY s.snapshot_date DESC,s.fetched_at DESC LIMIT 1) AS snapshot_date
    FROM public.gruplar g
    WHERE g.id=p_grup AND g.closed_at IS NULL
      AND EXISTS(SELECT 1 FROM public.grup_uyeleri me
                 WHERE me.group_id=g.id AND me.user_id=auth.uid())
  ), village_stats AS (
    SELECT b.group_id,b.user_id,count(v.village_id)::integer AS village_count,
      coalesce(sum(v.population),0)::bigint AS total_population,
      min(v.tribe)::smallint AS tribe,
      nullif(min(v.alliance_tag),'')::text AS alliance_tag
    FROM public.grup_harita_oyuncu_baglantilari b
    JOIN group_context c ON c.id=b.group_id
    LEFT JOIN public.map_villages v
      ON v.snapshot_id=c.snapshot_id AND v.player_id=b.player_id
    GROUP BY b.group_id,b.user_id
  )
  SELECT u.user_id,pr.kullanici_adi,b.player_name,
    coalesce(vs.total_population,0),coalesce(vs.village_count,0),
    vs.tribe,vs.alliance_tag,coalesce(plan.plan_code,'free'),
    u.can_plan,u.delegated_plan,u.user_id=c.owner_id,c.snapshot_date
  FROM group_context c
  JOIN public.grup_uyeleri u ON u.group_id=c.id
  JOIN public.profiller pr ON pr.id=u.user_id
  LEFT JOIN public.grup_harita_oyuncu_baglantilari b
    ON b.group_id=u.group_id AND b.user_id=u.user_id
  LEFT JOIN village_stats vs ON vs.group_id=u.group_id AND vs.user_id=u.user_id
  LEFT JOIN LATERAL (
    SELECT k.plan_code FROM public.kullanici_paketleri k
    WHERE k.user_id=u.user_id AND k.starts_at<=statement_timestamp()
      AND k.expires_at>statement_timestamp()
  ) plan ON true
  ORDER BY u.user_id=c.owner_id DESC,lower(coalesce(b.player_name,pr.kullanici_adi)),u.user_id;
$$;

REVOKE ALL ON FUNCTION public.grup_uyeleri_paneli(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_uyeleri_paneli(uuid) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
