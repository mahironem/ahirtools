BEGIN;
SET LOCAL lock_timeout='5s';

-- Allow only active group planners to change Active/Passive on shared armies.
CREATE OR REPLACE FUNCTION public.grup_ordusu_durum_degistir(
  p_grup uuid,
  p_ordu_id bigint,
  p_durum text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path=''
AS $$
BEGIN
  IF p_durum IS NULL OR p_durum NOT IN ('Aktif','Pasif') THEN
    RAISE EXCEPTION 'Geçersiz ordu durumu' USING ERRCODE='22023';
  END IF;

  IF NOT public.grup_planlama_hakki(p_grup) THEN
    RAISE EXCEPTION 'Grup planlama yetkisi gerekli' USING ERRCODE='42501';
  END IF;

  UPDATE public.ordular o
  SET durum=p_durum
  WHERE o.id=p_ordu_id
    AND o.group_id=p_grup
    AND o.ekip_paylasimi
    AND NOT public.ekip_ordu_bos_mu(o.asker_verileri)
    AND EXISTS (
      SELECT 1 FROM public.grup_uyeleri u
      WHERE u.group_id=p_grup AND u.user_id=o.owner_id
    )
    AND EXISTS (
      SELECT 1 FROM public.gruplar g
      WHERE g.id=p_grup AND g.world_id=o.world_id AND g.closed_at IS NULL
    );

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Paylaşılmış grup ordusu bulunamadı' USING ERRCODE='42501';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.grup_ordusu_durum_degistir(uuid,bigint,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_ordusu_durum_degistir(uuid,bigint,text) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
