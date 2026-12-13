-- Ekip Ruhu üyeleri kendi arşiv geçmişini silebilir; planlama yetkilileri
-- grupta görüntüleyebildikleri paylaşılan ordu geçmişini de temizleyebilir.
BEGIN;
SET LOCAL lock_timeout = '5s';

CREATE OR REPLACE FUNCTION public.grup_ordu_gecmisi_sil(
  p_grup uuid,
  p_gecmis_id bigint DEFAULT NULL
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_can_plan boolean;
  v_deleted integer;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Oturum açmanız gerekiyor.' USING ERRCODE = '42501';
  END IF;

  -- Arşiv RPC'siyle aynı aktif grup, dünya ve paket koşulları.
  SELECT public.grup_planlama_hakki(p_grup)
  INTO v_can_plan
  FROM public.gruplar g
  JOIN public.grup_uyeleri viewer
    ON viewer.group_id = g.id AND viewer.user_id = v_user
  JOIN public.game_worlds w ON w.id = g.world_id
  JOIN public.kullanici_paketleri k ON k.user_id = g.owner_id
  JOIN public.uyelik_paketleri plan ON plan.code = k.plan_code
  WHERE g.id = p_grup AND g.closed_at IS NULL
    AND w.status = 'active' AND w.sync_enabled AND w.map_radius = 200
    AND plan.group_limit > 0
    AND k.starts_at <= statement_timestamp()
    AND statement_timestamp() < k.expires_at;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Bu grubun arşivini yönetme yetkiniz yok.' USING ERRCODE = '42501';
  END IF;

  DELETE FROM public.ordu_gecmisi h
  USING public.ordular current_army
  JOIN public.grup_uyeleri army_owner
    ON army_owner.group_id = p_grup
   AND army_owner.user_id = current_army.owner_id
  WHERE h.group_id = p_grup
    AND h.world_id = current_army.world_id
    AND h.army_id = current_army.id
    AND current_army.group_id = p_grup
    AND current_army.ekip_paylasimi
    AND NOT public.ekip_ordu_bos_mu(current_army.asker_verileri)
    AND (v_can_plan OR h.owner_id = v_user)
    AND (p_gecmis_id IS NULL OR h.id = p_gecmis_id);

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  IF p_gecmis_id IS NOT NULL AND v_deleted = 0 THEN
    RAISE EXCEPTION 'Bu geçmiş kaydı bulunamadı veya silme yetkiniz yok.' USING ERRCODE = '42501';
  END IF;
  RETURN v_deleted;
END;
$$;

REVOKE ALL ON FUNCTION public.grup_ordu_gecmisi_sil(uuid, bigint)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.grup_ordu_gecmisi_sil(uuid, bigint)
  TO authenticated;

NOTIFY pgrst, 'reload schema';
COMMIT;
