BEGIN;
SET LOCAL lock_timeout='5s';
CREATE OR REPLACE FUNCTION public.grup_gorevi_harita_dogrula()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_player integer; v_xy integer[]; v_snapshot uuid; v_player_name text;
BEGIN
  IF NEW.group_id IS NULL THEN RETURN NEW; END IF;
  -- Keep historical tasks when the membership FK clears their former assignee.
  IF TG_OP='UPDATE' AND OLD.atanan_uye_id IS NOT NULL AND NEW.atanan_uye_id IS NULL THEN RETURN NEW; END IF;
  v_xy:=regexp_match(NEW.saldiran_koordinat,'\(?\s*(-?[0-9]+)\s*\|\s*(-?[0-9]+)\s*\)?');
  IF v_xy IS NULL OR NEW.atanan_uye_id IS NULL THEN RAISE EXCEPTION 'Görev atanmış üyeye ait harita köyü kullanmalı' USING ERRCODE='22023'; END IF;
  SELECT player_id INTO v_player FROM public.grup_harita_oyuncu_baglantilari WHERE group_id=NEW.group_id AND user_id=NEW.atanan_uye_id;
  IF v_player IS NULL THEN RAISE EXCEPTION 'Atanan üyenin Travian hesabı eşleşmemiş' USING ERRCODE='42501'; END IF;
  SELECT id INTO v_snapshot FROM public.map_snapshots WHERE world_id=NEW.world_id AND status='ready' ORDER BY snapshot_date DESC,fetched_at DESC LIMIT 1;
  SELECT player_name INTO v_player_name FROM public.map_villages WHERE snapshot_id=v_snapshot AND player_id=v_player AND x=v_xy[1]::integer AND y=v_xy[2]::integer;
  IF v_player_name IS NULL OR NOT EXISTS(SELECT 1 FROM public.ordular WHERE group_id=NEW.group_id AND world_id=NEW.world_id AND owner_id=NEW.atanan_uye_id AND map_player_id=v_player AND x_koordinat=v_xy[1]::integer AND y_koordinat=v_xy[2]::integer) THEN
    RAISE EXCEPTION 'Saldırı köyü atanan üyenin eşleşmiş ordularından olmalı' USING ERRCODE='42501';
  END IF;
  NEW.saldiran_oyuncu:=v_player_name;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.grup_gorevi_harita_dogrula() FROM PUBLIC,anon;
COMMIT;
