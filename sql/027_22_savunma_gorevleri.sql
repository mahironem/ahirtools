BEGIN;
SET LOCAL lock_timeout='5s';
CREATE OR REPLACE FUNCTION public.grup_gorevi_harita_dogrula()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_player integer; v_xy integer[]; v_snapshot uuid; v_player_name text;
BEGIN
  IF NEW.group_id IS NULL THEN RETURN NEW; END IF;
  IF TG_OP='UPDATE' AND OLD.atanan_uye_id IS NOT NULL AND NEW.atanan_uye_id IS NULL
     AND NOT EXISTS(SELECT 1 FROM public.grup_uyeleri WHERE group_id=OLD.group_id AND user_id=OLD.atanan_uye_id) THEN RETURN NEW; END IF;
  v_xy:=regexp_match(NEW.saldiran_koordinat,'\(?\s*(-?[0-9]+)\s*\|\s*(-?[0-9]+)\s*\)?');
  IF v_xy IS NULL THEN RAISE EXCEPTION 'Saldıran köy koordinatı geçersiz' USING ERRCODE='22023'; END IF;
  SELECT id INTO v_snapshot FROM public.map_snapshots WHERE world_id=NEW.world_id AND status='ready' ORDER BY snapshot_date DESC,fetched_at DESC LIMIT 1;
  IF NEW.atanan_uye_id IS NULL THEN
    IF NOT public.grup_planlama_hakki(NEW.group_id) THEN RAISE EXCEPTION 'Atamasız görev yalnızca planlayıcı tarafından oluşturulabilir' USING ERRCODE='42501'; END IF;
    SELECT v.player_id,v.player_name INTO v_player,v_player_name FROM public.map_villages v
    WHERE v.snapshot_id=v_snapshot AND v.x=v_xy[1]::integer AND v.y=v_xy[2]::integer;
    IF v_player IS NULL OR NOT EXISTS(SELECT 1 FROM public.ordular o WHERE o.group_id=NEW.group_id AND o.world_id=NEW.world_id
      AND o.owner_id IS NULL AND o.map_player_id=v_player AND o.x_koordinat=v_xy[1]::integer AND o.y_koordinat=v_xy[2]::integer
      AND o.ekip_paylasimi AND NOT public.ekip_ordu_bos_mu(o.asker_verileri)
      AND CASE WHEN NEW.saldiri_turu='Savunma' THEN o.durum='Aktif' AND coalesce(o.ekip_yonetici_savunma,o.ekip_uye_savunma,o.ekip_auto_savunma,false) ELSE coalesce(o.ekip_yonetici_saldiri,o.ekip_uye_saldiri,o.ekip_auto_saldiri,false) END) THEN
      RAISE EXCEPTION 'Atamasız görev yalnızca sahipsiz, paylaşılan bir yönetici ordusunu kullanabilir' USING ERRCODE='42501';
    END IF;
    NEW.saldiran_oyuncu:=v_player_name;
    RETURN NEW;
  END IF;
  SELECT player_id INTO v_player FROM public.grup_harita_oyuncu_baglantilari WHERE group_id=NEW.group_id AND user_id=NEW.atanan_uye_id;
  IF v_player IS NULL THEN RAISE EXCEPTION 'Atanan üyenin Travian hesabı eşleşmemiş' USING ERRCODE='42501'; END IF;
  SELECT player_name INTO v_player_name FROM public.map_villages WHERE snapshot_id=v_snapshot AND player_id=v_player AND x=v_xy[1]::integer AND y=v_xy[2]::integer;
  IF v_player_name IS NULL OR NOT EXISTS(SELECT 1 FROM public.ordular o WHERE o.group_id=NEW.group_id AND o.world_id=NEW.world_id
    AND o.owner_id=NEW.atanan_uye_id AND o.map_player_id=v_player AND o.x_koordinat=v_xy[1]::integer AND o.y_koordinat=v_xy[2]::integer
    AND o.ekip_paylasimi AND NOT public.ekip_ordu_bos_mu(o.asker_verileri)
    AND CASE WHEN NEW.saldiri_turu='Savunma' THEN o.durum='Aktif' AND coalesce(o.ekip_yonetici_savunma,o.ekip_uye_savunma,o.ekip_auto_savunma,false) ELSE coalesce(o.ekip_yonetici_saldiri,o.ekip_uye_saldiri,o.ekip_auto_saldiri,false) END) THEN
    RAISE EXCEPTION 'Göreve uygun, paylaşılmış bir kaynak ordusu gerekli' USING ERRCODE='42501';
  END IF;
  NEW.saldiran_oyuncu:=v_player_name;
  RETURN NEW;
END $$;
COMMIT;
