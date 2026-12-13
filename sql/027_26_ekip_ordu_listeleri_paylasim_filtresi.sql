-- Ekip Ruhu listeleri yalnız paylaşılmış ordu satırlarını döndürür.
-- Ordu Ekle akışı, sahibinin paylaşım ayarını değiştirebilmesi için
-- grup_ordularim(uuid) ile kendi paylaşılmamış kayıtlarını görmeye devam eder.
BEGIN;
SET LOCAL lock_timeout = '5s';

CREATE OR REPLACE FUNCTION public.grup_ordulari(p_grup uuid)
RETURNS SETOF public.ordular
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT o.*
  FROM public.gruplar g
  JOIN public.grup_uyeleri viewer
    ON viewer.group_id = g.id AND viewer.user_id = auth.uid()
  JOIN public.profiller pr ON pr.id = viewer.user_id
  JOIN public.game_worlds w ON w.id = g.world_id
  JOIN public.kullanici_paketleri k ON k.user_id = g.owner_id
  JOIN public.uyelik_paketleri p ON p.code = k.plan_code
  JOIN public.ordular o ON (o.group_id, o.world_id) = (g.id, g.world_id)
  LEFT JOIN public.grup_uyeleri army_owner
    ON army_owner.group_id = g.id AND army_owner.user_id = o.owner_id
  WHERE g.id = p_grup
    AND g.closed_at IS NULL
    AND p.group_limit > 0
    AND w.status = 'active' AND w.sync_enabled AND w.map_radius = 200
    AND k.starts_at <= statement_timestamp()
    AND statement_timestamp() < k.expires_at
    AND o.ekip_paylasimi
    AND (
      o.owner_id = viewer.user_id
      OR (
        public.grup_planlama_hakki(p_grup)
        AND (o.owner_id IS NULL OR army_owner.user_id IS NOT NULL)
      )
    )
  ORDER BY o.id DESC;
$$;

CREATE OR REPLACE FUNCTION public.grup_ordularim_paylasilan(p_grup uuid)
RETURNS SETOF public.ordular
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT o.*
  FROM public.gruplar g
  JOIN public.grup_uyeleri viewer
    ON viewer.group_id = g.id AND viewer.user_id = auth.uid()
  JOIN public.profiller pr ON pr.id = viewer.user_id
  JOIN public.game_worlds w ON w.id = g.world_id
  JOIN public.kullanici_paketleri k ON k.user_id = g.owner_id
  JOIN public.uyelik_paketleri p ON p.code = k.plan_code
  JOIN public.ordular o
    ON (o.group_id, o.world_id) = (g.id, g.world_id)
   AND o.owner_id = viewer.user_id AND o.ekip_paylasimi
  WHERE g.id = p_grup
    AND g.closed_at IS NULL
    AND p.group_limit > 0
    AND w.status = 'active' AND w.sync_enabled AND w.map_radius = 200
    AND k.starts_at <= statement_timestamp()
    AND statement_timestamp() < k.expires_at
  ORDER BY o.id DESC;
$$;

REVOKE ALL ON FUNCTION public.grup_ordulari(uuid),
  public.grup_ordularim_paylasilan(uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.grup_ordulari(uuid),
  public.grup_ordularim_paylasilan(uuid)
  TO authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
