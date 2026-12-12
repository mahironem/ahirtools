-- Ordu arşivi oyuncu gelişim ekranı için geçmiş satırlarında hesap sahibini döndür.
BEGIN;
SET LOCAL lock_timeout='5s';

DROP FUNCTION IF EXISTS public.grup_ordu_gecmisi(uuid);
CREATE FUNCTION public.grup_ordu_gecmisi(p_grup uuid)
RETURNS TABLE(id bigint,army_id bigint,player_name text,event_type text,recorded_at timestamptz,
              snapshot jsonb,owner_id uuid,owner_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT h.id,h.army_id,h.player_name,h.event_type,h.recorded_at,h.snapshot,h.owner_id,p.kullanici_adi
  FROM public.ordu_gecmisi h
  JOIN public.gruplar g ON (g.id,g.world_id)=(h.group_id,h.world_id)
  JOIN public.grup_uyeleri viewer ON viewer.group_id=g.id AND viewer.user_id=auth.uid()
  JOIN public.game_worlds w ON w.id=g.world_id
  JOIN public.kullanici_paketleri k ON k.user_id=g.owner_id
  JOIN public.uyelik_paketleri plan ON plan.code=k.plan_code
  JOIN public.ordular current_army ON current_army.id=h.army_id
    AND current_army.group_id=g.id AND current_army.world_id=g.world_id
    AND current_army.ekip_paylasimi
    AND NOT public.ekip_ordu_bos_mu(current_army.asker_verileri)
  JOIN public.grup_uyeleri owner_membership
    ON owner_membership.group_id=g.id AND owner_membership.user_id=current_army.owner_id
  LEFT JOIN public.profiller p ON p.id=h.owner_id
  WHERE g.id=p_grup AND g.closed_at IS NULL AND w.status='active' AND w.sync_enabled AND w.map_radius=200
    AND plan.group_limit>0 AND k.starts_at<=statement_timestamp() AND statement_timestamp()<k.expires_at
    AND (h.owner_id=auth.uid() OR public.grup_planlama_hakki(p_grup))
  ORDER BY h.recorded_at DESC,h.id DESC;
$$;

REVOKE ALL ON FUNCTION public.grup_ordu_gecmisi(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_ordu_gecmisi(uuid) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
