BEGIN;

CREATE FUNCTION public.ekiplerim()
RETURNS TABLE(group_id uuid, group_name text, world_id uuid, world_name text, role text, can_plan boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT g.id,g.name,g.world_id,w.name,u.role,(u.can_plan AND public.grup_planlama_hakki(g.id))
 FROM public.grup_uyeleri u
 JOIN public.gruplar g ON g.id=u.group_id
 JOIN public.game_worlds w ON w.id=g.world_id
 WHERE u.user_id=auth.uid() AND g.closed_at IS NULL
 ORDER BY g.name,g.created_at DESC
$$;
REVOKE ALL ON FUNCTION public.ekiplerim() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.ekiplerim() TO authenticated;

CREATE FUNCTION public.grup_planlama_uyeleri(p_grup uuid)
RETURNS TABLE(user_id uuid, kullanici_adi text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT u.user_id, p.kullanici_adi
 FROM public.grup_uyeleri u
 JOIN public.profiller p ON p.id=u.user_id
 WHERE u.group_id=p_grup AND public.grup_planlama_hakki(p_grup)
 ORDER BY p.kullanici_adi, u.user_id
$$;
REVOKE ALL ON FUNCTION public.grup_planlama_uyeleri(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_planlama_uyeleri(uuid) TO authenticated;
COMMIT;
