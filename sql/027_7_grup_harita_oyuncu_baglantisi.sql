BEGIN;
SET LOCAL lock_timeout='5s';

CREATE INDEX IF NOT EXISTS map_villages_player_name_prefix_idx
  ON public.map_villages (snapshot_id, lower(player_name) text_pattern_ops);

CREATE TABLE public.grup_harita_oyuncu_baglantilari (
  group_id uuid NOT NULL,
  user_id uuid NOT NULL,
  player_id integer NOT NULL CHECK (player_id > 0),
  player_name text NOT NULL CHECK (length(btrim(player_name)) BETWEEN 1 AND 200),
  linked_at timestamptz NOT NULL DEFAULT statement_timestamp(),
  PRIMARY KEY (group_id,user_id),
  UNIQUE (group_id,player_id),
  FOREIGN KEY (group_id,user_id) REFERENCES public.grup_uyeleri(group_id,user_id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX grup_harita_oyuncu_adi_uq ON public.grup_harita_oyuncu_baglantilari(group_id,lower(player_name));
ALTER TABLE public.grup_harita_oyuncu_baglantilari ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.grup_harita_oyuncu_baglantilari FROM PUBLIC,anon,authenticated;

CREATE FUNCTION public.grup_harita_oyuncu_ara(p_grup uuid,p_prefix text)
RETURNS TABLE(player_id integer,player_name text,alliance_tag text,village_count bigint,snapshot_date date)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE v_world uuid; v_snapshot uuid;
BEGIN
  SELECT g.world_id INTO v_world FROM public.gruplar g
  JOIN public.grup_uyeleri u ON u.group_id=g.id AND u.user_id=auth.uid()
  JOIN public.game_worlds w ON w.id=g.world_id
  JOIN public.kullanici_paketleri k ON k.user_id=g.owner_id
  JOIN public.uyelik_paketleri p ON p.code=k.plan_code
  WHERE g.id=p_grup AND g.closed_at IS NULL AND w.status='active' AND w.sync_enabled AND w.map_radius=200
    AND p.group_limit>0 AND k.starts_at<=statement_timestamp() AND statement_timestamp()<k.expires_at;
  IF v_world IS NULL OR length(btrim(coalesce(p_prefix,'')))<3 OR length(p_prefix)>100 THEN
    RAISE EXCEPTION 'Aktif grup ve en az 3 harf gerekli' USING ERRCODE='22023';
  END IF;
  SELECT s.id INTO v_snapshot FROM public.map_snapshots s WHERE s.world_id=v_world AND s.status='ready'
    ORDER BY s.snapshot_date DESC,s.fetched_at DESC LIMIT 1;
  IF v_snapshot IS NULL THEN RETURN; END IF;
  RETURN QUERY SELECT v.player_id,min(v.player_name),min(v.alliance_tag),count(*)::bigint,max(s.snapshot_date)
    FROM public.map_villages v JOIN public.map_snapshots s ON s.id=v.snapshot_id
    WHERE v.snapshot_id=v_snapshot AND lower(v.player_name) LIKE
      replace(replace(replace(lower(btrim(p_prefix)),'\','\\'),'%','\%'),'_','\_')||'%' ESCAPE '\'
      AND v.player_id>0
      AND NOT EXISTS (SELECT 1 FROM public.grup_harita_oyuncu_baglantilari b
        WHERE b.group_id=p_grup AND b.player_id=v.player_id AND b.user_id<>auth.uid())
    GROUP BY v.player_id ORDER BY min(v.player_name) LIMIT 20;
END $$;

CREATE FUNCTION public.grup_harita_baglantim(p_grup uuid)
RETURNS TABLE(player_id integer,player_name text,linked_at timestamptz,snapshot_date date)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT b.player_id,b.player_name,b.linked_at,s.snapshot_date FROM public.grup_harita_oyuncu_baglantilari b
  JOIN public.grup_uyeleri u ON u.group_id=b.group_id AND u.user_id=auth.uid()
  JOIN public.gruplar g ON g.id=b.group_id AND g.closed_at IS NULL
  LEFT JOIN LATERAL (SELECT ms.snapshot_date FROM public.map_snapshots ms WHERE ms.world_id=g.world_id AND ms.status='ready'
    ORDER BY ms.snapshot_date DESC,ms.fetched_at DESC LIMIT 1) s ON true
  WHERE b.group_id=p_grup AND b.user_id=auth.uid();
$$;

CREATE FUNCTION public.grup_harita_bagla(p_grup uuid,p_player_id integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_world uuid; v_name text;
BEGIN
  SELECT g.world_id INTO v_world FROM public.gruplar g
  JOIN public.grup_uyeleri u ON u.group_id=g.id AND u.user_id=auth.uid()
  JOIN public.game_worlds w ON w.id=g.world_id
  JOIN public.kullanici_paketleri k ON k.user_id=g.owner_id JOIN public.uyelik_paketleri p ON p.code=k.plan_code
  WHERE g.id=p_grup AND g.closed_at IS NULL AND w.status='active' AND w.sync_enabled AND w.map_radius=200
    AND p.group_limit>0 AND k.starts_at<=statement_timestamp() AND statement_timestamp()<k.expires_at FOR SHARE OF g,u;
  IF v_world IS NULL OR p_player_id<=0 THEN RAISE EXCEPTION 'Aktif grup üyeliği gerekli' USING ERRCODE='42501'; END IF;
  SELECT min(v.player_name) INTO v_name FROM public.map_villages v JOIN public.map_snapshots s ON s.id=v.snapshot_id
  WHERE s.world_id=v_world AND s.status='ready' AND s.id=(SELECT id FROM public.map_snapshots WHERE world_id=v_world AND status='ready' ORDER BY snapshot_date DESC,fetched_at DESC LIMIT 1)
    AND v.player_id=p_player_id;
  IF v_name IS NULL THEN RAISE EXCEPTION 'Oyuncu son harita görüntüsünde bulunamadı' USING ERRCODE='22023'; END IF;
  IF EXISTS (SELECT 1 FROM public.grup_harita_oyuncu_baglantilari WHERE group_id=p_grup AND user_id=auth.uid() AND player_id<>p_player_id) THEN
    RAISE EXCEPTION 'Mevcut eşleşmeyi değiştirmek için grup yetkilisinden kaldırmasını isteyin' USING ERRCODE='23505';
  END IF;
  INSERT INTO public.grup_harita_oyuncu_baglantilari(group_id,user_id,player_id,player_name)
  VALUES(p_grup,auth.uid(),p_player_id,v_name)
  ON CONFLICT(group_id,user_id) DO UPDATE SET player_name=EXCLUDED.player_name;
END $$;

CREATE FUNCTION public.grup_harita_koylerim(p_grup uuid)
RETURNS TABLE(village_id integer,village_name text,x integer,y integer,tribe smallint,alliance_tag text,population integer,snapshot_date date)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT v.village_id,v.village_name,v.x,v.y,v.tribe,v.alliance_tag,v.population,s.snapshot_date
  FROM public.grup_harita_oyuncu_baglantilari b JOIN public.gruplar g ON g.id=b.group_id AND g.closed_at IS NULL
  JOIN public.grup_uyeleri u ON u.group_id=g.id AND u.user_id=auth.uid()
  JOIN public.map_snapshots s ON s.world_id=g.world_id AND s.status='ready'
    AND s.id=(SELECT id FROM public.map_snapshots WHERE world_id=g.world_id AND status='ready' ORDER BY snapshot_date DESC,fetched_at DESC LIMIT 1)
  JOIN public.map_villages v ON v.snapshot_id=s.id AND v.player_id=b.player_id
  WHERE b.group_id=p_grup AND b.user_id=auth.uid() ORDER BY v.village_name,v.village_id;
$$;

CREATE FUNCTION public.grup_harita_baglantilari(p_grup uuid)
RETURNS TABLE(user_id uuid,account_name text,player_id integer,player_name text,linked_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT b.user_id,pr.kullanici_adi,b.player_id,b.player_name,b.linked_at
  FROM public.grup_harita_oyuncu_baglantilari b JOIN public.profiller pr ON pr.id=b.user_id
  WHERE b.group_id=p_grup AND public.grup_planlama_hakki(p_grup) ORDER BY pr.kullanici_adi;
$$;

CREATE FUNCTION public.grup_harita_baglantisi_kaldir(p_grup uuid,p_user_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
  IF NOT public.grup_planlama_hakki(p_grup) THEN RAISE EXCEPTION 'Grup yönetici yetkisi gerekli' USING ERRCODE='42501'; END IF;
  DELETE FROM public.grup_harita_oyuncu_baglantilari WHERE group_id=p_grup AND user_id=p_user_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Eşleşme bulunamadı' USING ERRCODE='P0002'; END IF;
END $$;

-- Group army rows must correspond to a village owned by the linked map player.
ALTER TABLE public.ordular ADD COLUMN IF NOT EXISTS map_player_id integer;
CREATE FUNCTION public.grup_ordusu_harita_dogrula()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_player integer; v_world uuid; v_snapshot uuid; v_name text; v_village text; v_tribe smallint;
BEGIN
  IF NEW.group_id IS NULL THEN RETURN NEW; END IF;
  SELECT b.player_id,g.world_id INTO v_player,v_world FROM public.grup_harita_oyuncu_baglantilari b
  JOIN public.gruplar g ON g.id=b.group_id AND g.closed_at IS NULL
  WHERE b.group_id=NEW.group_id AND b.user_id=NEW.owner_id;
  IF v_player IS NULL OR NEW.world_id IS DISTINCT FROM v_world THEN RAISE EXCEPTION 'Önce grup için Travian hesabınızı eşleştirin' USING ERRCODE='42501'; END IF;
  SELECT id INTO v_snapshot FROM public.map_snapshots WHERE world_id=v_world AND status='ready' ORDER BY snapshot_date DESC,fetched_at DESC LIMIT 1;
  SELECT player_name,village_name,tribe INTO v_name,v_village,v_tribe FROM public.map_villages
    WHERE snapshot_id=v_snapshot AND player_id=v_player AND x=NEW.x_koordinat AND y=NEW.y_koordinat;
  IF v_name IS NULL THEN RAISE EXCEPTION 'Koordinat eşleşen oyuncunun son harita köyü değil' USING ERRCODE='22023'; END IF;
  NEW.map_player_id:=v_player; NEW.kullanici_adi:=v_name; NEW.koy_adi:=v_village;
  NEW.irk:=CASE v_tribe WHEN 1 THEN 'Roma' WHEN 2 THEN 'Cermen' WHEN 3 THEN 'Galya' WHEN 6 THEN 'Mısır' WHEN 7 THEN 'Hun' ELSE NEW.irk END;
  RETURN NEW;
END $$;
CREATE TRIGGER grup_ordusu_harita_dogrula BEFORE INSERT OR UPDATE OF group_id,world_id,owner_id,kullanici_adi,koy_adi,x_koordinat,y_koordinat,irk
ON public.ordular FOR EACH ROW EXECUTE FUNCTION public.grup_ordusu_harita_dogrula();

-- A group task can only use an attack village belonging to its assignee's linked player.
CREATE OR REPLACE FUNCTION public.grup_gorevi_harita_dogrula()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_player integer; v_xy integer[]; v_snapshot uuid; v_player_name text;
BEGIN
  IF NEW.group_id IS NULL THEN RETURN NEW; END IF;
  -- Membership removal uses the existing FK's ON DELETE SET NULL; retain the historic task.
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
CREATE TRIGGER grup_gorevi_harita_dogrula BEFORE INSERT OR UPDATE OF group_id,world_id,atanan_uye_id,saldiran_koordinat
ON public.operasyonlar FOR EACH ROW EXECUTE FUNCTION public.grup_gorevi_harita_dogrula();

REVOKE ALL ON FUNCTION public.grup_harita_oyuncu_ara(uuid,text),public.grup_harita_baglantim(uuid),
  public.grup_harita_bagla(uuid,integer),public.grup_harita_koylerim(uuid),public.grup_harita_baglantilari(uuid),
  public.grup_harita_baglantisi_kaldir(uuid,uuid),public.grup_ordusu_harita_dogrula(),public.grup_gorevi_harita_dogrula()
  FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_harita_oyuncu_ara(uuid,text),public.grup_harita_baglantim(uuid),
  public.grup_harita_bagla(uuid,integer),public.grup_harita_koylerim(uuid),public.grup_harita_baglantilari(uuid),
  public.grup_harita_baglantisi_kaldir(uuid,uuid) TO authenticated;
COMMIT;
