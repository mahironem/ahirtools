BEGIN;
SET LOCAL lock_timeout='5s';

-- Members may correct their own map account without removing army/task history.
-- Shared army visibility and manager role overrides are reset to avoid stale plans.
CREATE OR REPLACE FUNCTION public.grup_harita_baglantimi_kaldir(p_grup uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
  PERFORM 1 FROM public.gruplar g
  JOIN public.grup_uyeleri u ON u.group_id=g.id AND u.user_id=auth.uid()
  WHERE g.id=p_grup AND g.closed_at IS NULL
  FOR SHARE OF g,u;
  IF NOT FOUND THEN RAISE EXCEPTION 'Aktif grup üyeliği gerekli' USING ERRCODE='42501'; END IF;

  UPDATE public.ordular SET ekip_paylasimi=false,ekip_yonetici_saldiri=NULL,ekip_yonetici_savunma=NULL
  WHERE group_id=p_grup AND owner_id=auth.uid();

  DELETE FROM public.grup_harita_oyuncu_baglantilari
  WHERE group_id=p_grup AND user_id=auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Bu grupta bağlı Travian hesabı bulunamadı' USING ERRCODE='P0002'; END IF;
END $$;

REVOKE ALL ON FUNCTION public.grup_harita_baglantimi_kaldir(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_harita_baglantimi_kaldir(uuid) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
