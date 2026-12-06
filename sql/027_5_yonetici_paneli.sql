BEGIN;
SET LOCAL lock_timeout='5s';
CREATE FUNCTION public.grup_yonetim_uyeleri(p_grup uuid)
RETURNS TABLE(user_id uuid, kullanici_adi text, can_plan boolean, delegated_plan boolean, personal_pro boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT u.user_id, p.kullanici_adi, u.can_plan, u.delegated_plan,
    EXISTS(SELECT 1 FROM public.kullanici_paketleri k
      JOIN public.uyelik_paketleri pk ON pk.code=k.plan_code
      WHERE k.user_id=u.user_id AND pk.personal_pro
        AND k.starts_at<=statement_timestamp() AND statement_timestamp()<k.expires_at)
  FROM public.gruplar g
  JOIN public.grup_uyeleri u ON u.group_id=g.id
  JOIN public.profiller p ON p.id=u.user_id
  WHERE g.id=p_grup AND g.owner_id=auth.uid() AND g.closed_at IS NULL
  ORDER BY p.kullanici_adi,u.user_id;
$$;
REVOKE ALL ON FUNCTION public.grup_yonetim_uyeleri(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_yonetim_uyeleri(uuid) TO authenticated;
COMMIT;
