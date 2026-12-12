-- Ekip Ruhu arşivi yalnız güncel olarak paylaşılmış orduları kapsar.
-- Aynı gün içindeki tekrarlı güncellemeler tek, son snapshot olarak tutulur.
-- Aynı asker sayıları yeniden kaydedilse bile günlük kontrol noktası yazılır.
BEGIN;
SET LOCAL lock_timeout='5s';

CREATE OR REPLACE FUNCTION public.ordu_gecmisi_kaydet()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path=''
AS $$
DECLARE
  rec public.ordular%ROWTYPE;
  v_new_snapshot jsonb;
  v_now timestamptz:=statement_timestamp();
  v_day_start timestamptz;
  v_history_id bigint;
BEGIN
  IF TG_OP='DELETE' THEN
    rec:=OLD;
  ELSE
    rec:=NEW;
  END IF;

  -- Bireysel arşiv davranışını koru.
  IF rec.group_id IS NULL THEN
    INSERT INTO public.ordu_gecmisi(
      world_id,army_id,player_name,event_type,owner_id,group_id,snapshot
    ) VALUES(
      rec.world_id,rec.id,coalesce(rec.kullanici_adi,''),lower(TG_OP),rec.owner_id,NULL,
      jsonb_build_object('koy_adi',rec.koy_adi,'x_koordinat',rec.x_koordinat,
        'y_koordinat',rec.y_koordinat,'irk',rec.irk,'guc_puani',rec.guc_puani,
        'asker_verileri',rec.asker_verileri,'son_guncelleme',rec.son_guncelleme)
    );
    IF TG_OP='DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
  END IF;

  IF TG_OP='DELETE' THEN
    IF OLD.ekip_paylasimi THEN
      INSERT INTO public.ordu_gecmisi(
        world_id,army_id,player_name,event_type,owner_id,group_id,snapshot
      ) VALUES(
        OLD.world_id,OLD.id,coalesce(OLD.kullanici_adi,''),'delete',OLD.owner_id,OLD.group_id,
        jsonb_build_object('koy_adi',OLD.koy_adi,'x_koordinat',OLD.x_koordinat,
          'y_koordinat',OLD.y_koordinat,'irk',OLD.irk,'guc_puani',OLD.guc_puani,
          'asker_verileri',OLD.asker_verileri,'son_guncelleme',OLD.son_guncelleme)
      );
    END IF;
    RETURN OLD;
  END IF;

  IF NOT NEW.ekip_paylasimi THEN RETURN NEW; END IF;

  v_new_snapshot:=jsonb_build_object(
    'koy_adi',NEW.koy_adi,'x_koordinat',NEW.x_koordinat,'y_koordinat',NEW.y_koordinat,
    'irk',NEW.irk,'guc_puani',NEW.guc_puani,
    'asker_verileri',(SELECT coalesce(jsonb_object_agg(e.key,e.value),'{}'::jsonb)
      FROM jsonb_each(coalesce(NEW.asker_verileri,'{}'::jsonb)) e WHERE left(e.key,1)<>'_')
  );

  -- İlk paylaşım veya grup/sahip değişikliği yeni bir başlangıç noktasıdır.
  IF TG_OP='INSERT' THEN
    INSERT INTO public.ordu_gecmisi(
      world_id,army_id,player_name,event_type,owner_id,group_id,snapshot
    ) VALUES(
      NEW.world_id,NEW.id,coalesce(NEW.kullanici_adi,''),'baseline',NEW.owner_id,NEW.group_id,v_new_snapshot
    );
    RETURN NEW;
  END IF;

  IF NOT OLD.ekip_paylasimi
     OR OLD.group_id IS DISTINCT FROM NEW.group_id
     OR OLD.owner_id IS DISTINCT FROM NEW.owner_id THEN
    INSERT INTO public.ordu_gecmisi(
      world_id,army_id,player_name,event_type,owner_id,group_id,snapshot
    ) VALUES(
      NEW.world_id,NEW.id,coalesce(NEW.kullanici_adi,''),'baseline',NEW.owner_id,NEW.group_id,v_new_snapshot
    );
    RETURN NEW;
  END IF;

  -- Tek satır/ordu/gün: aynı sayıların yeniden gönderilmesi dahil gün içi
  -- güncellemeler son duruma birleştirilir; böylece düzenli kontrol tarihi kalır.
  v_day_start:=date_trunc('day',v_now AT TIME ZONE 'Europe/Istanbul') AT TIME ZONE 'Europe/Istanbul';
  SELECT h.id INTO v_history_id
  FROM public.ordu_gecmisi h
  WHERE h.army_id=NEW.id AND h.world_id=NEW.world_id AND h.group_id=NEW.group_id
    AND h.event_type='update' AND h.recorded_at>=v_day_start
  ORDER BY h.recorded_at DESC,h.id DESC
  LIMIT 1;

  IF v_history_id IS NULL THEN
    INSERT INTO public.ordu_gecmisi(
      world_id,army_id,player_name,event_type,owner_id,group_id,snapshot
    ) VALUES(
      NEW.world_id,NEW.id,coalesce(NEW.kullanici_adi,''),'update',NEW.owner_id,NEW.group_id,v_new_snapshot
    );
  ELSE
    UPDATE public.ordu_gecmisi
    SET player_name=coalesce(NEW.kullanici_adi,''),owner_id=NEW.owner_id,
        recorded_at=v_now,snapshot=v_new_snapshot
    WHERE id=v_history_id;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.ordu_gecmisi_kaydet() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS ordu_gecmisi_trigger ON public.ordular;
CREATE TRIGGER ordu_gecmisi_trigger
AFTER INSERT OR DELETE OR UPDATE OF asker_verileri,ekip_paylasimi,koy_adi,
  x_koordinat,y_koordinat,irk,guc_puani,kullanici_adi,owner_id,group_id
ON public.ordular
FOR EACH ROW EXECUTE FUNCTION public.ordu_gecmisi_kaydet();

CREATE OR REPLACE FUNCTION public.grup_ordu_gecmisi(p_grup uuid)
RETURNS TABLE(id bigint,army_id bigint,player_name text,event_type text,recorded_at timestamptz,
              snapshot jsonb,owner_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT h.id,h.army_id,h.player_name,h.event_type,h.recorded_at,h.snapshot,p.kullanici_adi
  FROM public.ordu_gecmisi h
  JOIN public.gruplar g ON (g.id,g.world_id)=(h.group_id,h.world_id)
  JOIN public.grup_uyeleri viewer ON viewer.group_id=g.id AND viewer.user_id=auth.uid()
  JOIN public.game_worlds w ON w.id=g.world_id
  JOIN public.kullanici_paketleri k ON k.user_id=g.owner_id
  JOIN public.uyelik_paketleri plan ON plan.code=k.plan_code
  JOIN public.ordular current_army ON current_army.id=h.army_id
    AND current_army.group_id=g.id AND current_army.world_id=g.world_id
    AND current_army.ekip_paylasimi
  LEFT JOIN public.grup_uyeleri owner_membership
    ON owner_membership.group_id=g.id AND owner_membership.user_id=current_army.owner_id
  LEFT JOIN public.profiller p ON p.id=h.owner_id
  WHERE g.id=p_grup AND g.closed_at IS NULL AND w.status='active' AND w.sync_enabled AND w.map_radius=200
    AND plan.group_limit>0 AND k.starts_at<=statement_timestamp() AND statement_timestamp()<k.expires_at
    AND (current_army.owner_id IS NULL OR owner_membership.user_id IS NOT NULL)
    AND (h.owner_id=auth.uid() OR public.grup_planlama_hakki(p_grup))
  ORDER BY h.recorded_at DESC,h.id DESC;
$$;

REVOKE ALL ON FUNCTION public.grup_ordu_gecmisi(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_ordu_gecmisi(uuid) TO authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
