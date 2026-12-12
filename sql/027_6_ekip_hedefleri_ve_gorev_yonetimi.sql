BEGIN;
SET LOCAL lock_timeout='5s';

-- Shared target intelligence is group-scoped and available only to planners.
CREATE OR REPLACE FUNCTION public.grup_rakipleri(p_grup uuid)
RETURNS SETOF public.rakipler
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
  SELECT r.* FROM public.rakipler r
  JOIN public.gruplar g ON (g.id,g.world_id)=(r.group_id,r.world_id)
  WHERE g.id=p_grup AND g.closed_at IS NULL
    AND public.grup_planlama_hakki(p_grup)
  ORDER BY r.id DESC;
$$;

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
  LEFT JOIN public.profiller p ON p.id=h.owner_id
  WHERE g.id=p_grup AND g.closed_at IS NULL AND w.status='active' AND w.sync_enabled AND w.map_radius=200
    AND plan.group_limit>0 AND k.starts_at<=statement_timestamp() AND statement_timestamp()<k.expires_at
    AND (h.owner_id=auth.uid() OR public.grup_planlama_hakki(p_grup))
  ORDER BY h.recorded_at DESC,h.id DESC;
$$;

CREATE OR REPLACE FUNCTION public.grup_ordusu_sil(p_grup uuid,p_ordu_id bigint)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.grup_ordulari(p_grup) o
      WHERE o.id=p_ordu_id AND o.owner_id=auth.uid()) THEN
    RAISE EXCEPTION 'Only your own group army can be deleted' USING ERRCODE='42501';
  END IF;
  DELETE FROM public.ordular WHERE id=p_ordu_id AND group_id=p_grup AND owner_id=auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Army not found in this group' USING ERRCODE='42501'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.grup_rakip_kaydet(p_grup uuid,p_rakip_id bigint,p_rakip jsonb)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_world uuid; v_id bigint;
BEGIN
  SELECT g.world_id INTO v_world FROM public.gruplar g
  WHERE g.id=p_grup AND g.closed_at IS NULL AND public.grup_planlama_hakki(p_grup)
  FOR SHARE;
  IF v_world IS NULL THEN RAISE EXCEPTION 'Group planning permission required' USING ERRCODE='42501'; END IF;
  IF jsonb_typeof(p_rakip) IS DISTINCT FROM 'object' OR
     p_rakip-ARRAY['oyuncu_adi','koy_adi','x_koordinat','y_koordinat','birlik','irk','koy_turu','notlar']<>'{}'::jsonb THEN
    RAISE EXCEPTION 'Invalid target fields' USING ERRCODE='22023';
  END IF;
  IF coalesce(btrim(p_rakip->>'oyuncu_adi'),'')='' OR char_length(p_rakip->>'oyuncu_adi')>200 OR
     coalesce(btrim(p_rakip->>'koy_adi'),'')='' OR char_length(p_rakip->>'koy_adi')>200 OR
     coalesce(p_rakip->>'x_koordinat','') !~ '^-?[0-9]{1,3}$' OR coalesce(p_rakip->>'y_koordinat','') !~ '^-?[0-9]{1,3}$' OR
     abs((p_rakip->>'x_koordinat')::integer)>200 OR abs((p_rakip->>'y_koordinat')::integer)>200 THEN
    RAISE EXCEPTION 'Invalid target values' USING ERRCODE='22023';
  END IF;
  IF EXISTS (SELECT 1 FROM (VALUES ('birlik'),('irk'),('koy_turu'),('notlar')) f(key)
      WHERE char_length(coalesce(p_rakip->>f.key,''))>CASE f.key WHEN 'notlar' THEN 2000 ELSE 200 END) THEN
    RAISE EXCEPTION 'Target field is too long' USING ERRCODE='22023';
  END IF;
  IF p_rakip_id IS NULL THEN
    INSERT INTO public.rakipler(world_id,owner_id,group_id,oyuncu_adi,koy_adi,x_koordinat,y_koordinat,birlik,irk,koy_turu,notlar)
    VALUES(v_world,auth.uid(),p_grup,p_rakip->>'oyuncu_adi',p_rakip->>'koy_adi',
      (p_rakip->>'x_koordinat')::integer,(p_rakip->>'y_koordinat')::integer,
      p_rakip->>'birlik',p_rakip->>'irk',coalesce(p_rakip->>'koy_turu','Standart'),p_rakip->>'notlar')
    RETURNING id INTO v_id;
  ELSE
    UPDATE public.rakipler SET oyuncu_adi=p_rakip->>'oyuncu_adi',koy_adi=p_rakip->>'koy_adi',
      x_koordinat=(p_rakip->>'x_koordinat')::integer,y_koordinat=(p_rakip->>'y_koordinat')::integer,
      birlik=p_rakip->>'birlik',irk=p_rakip->>'irk',koy_turu=coalesce(p_rakip->>'koy_turu','Standart'),notlar=p_rakip->>'notlar'
    WHERE id=p_rakip_id AND group_id=p_grup AND world_id=v_world RETURNING id INTO v_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'Target not found in this group' USING ERRCODE='42501'; END IF;
  END IF;
  RETURN v_id;
END $$;

CREATE OR REPLACE FUNCTION public.grup_rakipleri_sil(p_grup uuid,p_ids bigint[])
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_world uuid; v_count integer;
BEGIN
  SELECT g.world_id INTO v_world FROM public.gruplar g
  WHERE g.id=p_grup AND g.closed_at IS NULL AND public.grup_planlama_hakki(p_grup)
  FOR SHARE;
  IF v_world IS NULL THEN RAISE EXCEPTION 'Group planning permission required' USING ERRCODE='42501'; END IF;
  IF p_ids IS NULL OR cardinality(p_ids)<1 OR cardinality(p_ids)>100 OR array_position(p_ids,NULL) IS NOT NULL THEN
    RAISE EXCEPTION 'Invalid target selection' USING ERRCODE='22023';
  END IF;
  DELETE FROM public.rakipler WHERE group_id=p_grup AND world_id=v_world AND id=ANY(p_ids);
  GET DIAGNOSTICS v_count=ROW_COUNT;
  RETURN v_count;
END $$;

-- One wizard run can create many tasks; keep the save atomic.
CREATE OR REPLACE FUNCTION public.grup_gorevleri_olustur(p_grup uuid,p_gorevler jsonb)
RETURNS bigint[] LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_item jsonb; v_ids bigint[]:='{}'; v_id bigint; v_user uuid;
BEGIN
  IF jsonb_typeof(p_gorevler) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Invalid task batch' USING ERRCODE='22023';
  END IF;
  IF jsonb_array_length(p_gorevler)<1 OR jsonb_array_length(p_gorevler)>100 THEN
    RAISE EXCEPTION 'Invalid task batch' USING ERRCODE='22023';
  END IF;
  IF NOT public.grup_planlama_hakki(p_grup) THEN RAISE EXCEPTION 'Group planning permission required' USING ERRCODE='42501'; END IF;
  FOR v_item IN SELECT value FROM jsonb_array_elements(p_gorevler)
  LOOP
    IF jsonb_typeof(v_item) IS DISTINCT FROM 'object' OR
       v_item-ARRAY['atanan_uye_id','gorev']<>'{}'::jsonb OR jsonb_typeof(v_item->'gorev') IS DISTINCT FROM 'object' THEN
      RAISE EXCEPTION 'Invalid task batch item' USING ERRCODE='22023';
    END IF;
    v_user:=(v_item->>'atanan_uye_id')::uuid;
    v_id:=public.grup_gorevi_olustur(p_grup,v_user,v_item->'gorev');
    v_ids:=array_append(v_ids,v_id);
  END LOOP;
  RETURN v_ids;
END $$;

CREATE OR REPLACE FUNCTION public.grup_gorevi_guncelle(p_grup uuid,p_gorev_id bigint,p_uye uuid,p_gorev jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_world uuid; v_task public.operasyonlar%ROWTYPE;
BEGIN
  SELECT g.world_id INTO v_world FROM public.gruplar g
  WHERE g.id=p_grup AND g.closed_at IS NULL AND public.grup_planlama_hakki(p_grup)
  FOR SHARE;
  IF v_world IS NULL THEN RAISE EXCEPTION 'Group planning permission required' USING ERRCODE='42501'; END IF;
  PERFORM 1 FROM public.grup_uyeleri WHERE group_id=p_grup AND user_id=p_uye FOR KEY SHARE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Assignee must be a group member' USING ERRCODE='22023'; END IF;
  IF jsonb_typeof(p_gorev) IS DISTINCT FROM 'object' OR
    p_gorev-ARRAY['saldiran_oyuncu','saldiran_koordinat','hedef_oyuncu','hedef_koordinat','saldiri_turu',
      'asker_hizi','papuc','tilsim','sure','cikis_saati','varis_saati','saldiri_sayisi','turnuva_yeri','oyuncu_notu']<>'{}'::jsonb THEN
    RAISE EXCEPTION 'Invalid task fields' USING ERRCODE='22023';
  END IF;
  SELECT * INTO v_task FROM jsonb_populate_record(NULL::public.operasyonlar,p_gorev);
  IF v_task.varis_saati<v_task.cikis_saati OR coalesce(v_task.saldiri_sayisi,1)<1 THEN
    RAISE EXCEPTION 'Invalid task timing or count' USING ERRCODE='22023';
  END IF;
  UPDATE public.operasyonlar SET atanan_uye_id=p_uye,saldiran_oyuncu=v_task.saldiran_oyuncu,
    saldiran_koordinat=v_task.saldiran_koordinat,hedef_oyuncu=v_task.hedef_oyuncu,
    hedef_koordinat=v_task.hedef_koordinat,saldiri_turu=v_task.saldiri_turu,asker_hizi=v_task.asker_hizi,
    papuc=v_task.papuc,tilsim=v_task.tilsim,sure=v_task.sure,cikis_saati=v_task.cikis_saati,
    varis_saati=v_task.varis_saati,saldiri_sayisi=coalesce(v_task.saldiri_sayisi,1),
    turnuva_yeri=v_task.turnuva_yeri,oyuncu_notu=v_task.oyuncu_notu
  WHERE id=p_gorev_id AND group_id=p_grup AND world_id=v_world;
  IF NOT FOUND THEN RAISE EXCEPTION 'Task not found in this group' USING ERRCODE='42501'; END IF;
END $$;

CREATE OR REPLACE FUNCTION public.grup_gorevi_sil(p_grup uuid,p_gorev_id bigint)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
  IF NOT public.grup_planlama_hakki(p_grup) THEN RAISE EXCEPTION 'Group planning permission required' USING ERRCODE='42501'; END IF;
  DELETE FROM public.operasyonlar WHERE id=p_gorev_id AND group_id=p_grup;
  IF NOT FOUND THEN RAISE EXCEPTION 'Task not found in this group' USING ERRCODE='42501'; END IF;
END $$;

REVOKE ALL ON FUNCTION public.grup_rakipleri(uuid),public.grup_rakip_kaydet(uuid,bigint,jsonb),
  public.grup_rakipleri_sil(uuid,bigint[]),public.grup_gorevleri_olustur(uuid,jsonb),
  public.grup_gorevi_guncelle(uuid,bigint,uuid,jsonb),public.grup_gorevi_sil(uuid,bigint),
  public.grup_ordu_gecmisi(uuid),public.grup_ordusu_sil(uuid,bigint) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_rakipleri(uuid),public.grup_rakip_kaydet(uuid,bigint,jsonb),
  public.grup_rakipleri_sil(uuid,bigint[]),public.grup_gorevleri_olustur(uuid,jsonb),
  public.grup_gorevi_guncelle(uuid,bigint,uuid,jsonb),public.grup_gorevi_sil(uuid,bigint),
  public.grup_ordu_gecmisi(uuid),public.grup_ordusu_sil(uuid,bigint) TO authenticated;
COMMIT;
