BEGIN;
SET LOCAL lock_timeout='5s';
CREATE FUNCTION public.grup_ordulari_toplu_kaydet(p_grup uuid,p_ordular jsonb)
RETURNS bigint[] LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_item jsonb; v_ids bigint[]:='{}'; v_id bigint; v_ordu_id bigint;
BEGIN
  IF jsonb_typeof(p_ordular) IS DISTINCT FROM 'array' OR jsonb_array_length(p_ordular)<1 OR jsonb_array_length(p_ordular)>100 THEN
    RAISE EXCEPTION 'Toplu ordu aktarımında 1–100 satır olmalı' USING ERRCODE='22023';
  END IF;
  FOR v_item IN SELECT value FROM jsonb_array_elements(p_ordular)
  LOOP
    IF jsonb_typeof(v_item) IS DISTINCT FROM 'object' OR v_item-ARRAY['ordu_id','ordu']<>'{}'::jsonb
       OR jsonb_typeof(v_item->'ordu') IS DISTINCT FROM 'object' THEN
      RAISE EXCEPTION 'Geçersiz toplu ordu satırı' USING ERRCODE='22023';
    END IF;
    IF v_item->'ordu_id' IS NULL OR v_item->'ordu_id'='null'::jsonb THEN v_ordu_id:=NULL;
    ELSE
      IF jsonb_typeof(v_item->'ordu_id') IS DISTINCT FROM 'number' OR coalesce(v_item->>'ordu_id','') !~ '^[1-9][0-9]{0,18}$' THEN
        RAISE EXCEPTION 'Geçersiz ordu kayıt numarası' USING ERRCODE='22023';
      END IF;
      v_ordu_id:=(v_item->>'ordu_id')::bigint;
    END IF;
    v_id:=public.grup_ordusu_kaydet(p_grup,v_ordu_id,v_item->'ordu');
    v_ids:=array_append(v_ids,v_id);
  END LOOP;
  RETURN v_ids;
END $$;
REVOKE ALL ON FUNCTION public.grup_ordulari_toplu_kaydet(uuid,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_ordulari_toplu_kaydet(uuid,jsonb) TO authenticated;
COMMIT;
