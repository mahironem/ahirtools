BEGIN;
SET LOCAL lock_timeout='5s';

-- Do not reinterpret any previously closed army as an active planning army.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.ordular
    WHERE group_id IS NOT NULL AND (
      (ekip_uye_saldiri IS FALSE AND ekip_uye_savunma IS FALSE)
      OR (ekip_yonetici_saldiri IS FALSE AND ekip_yonetici_savunma IS FALSE)
    )
  ) THEN
    RAISE EXCEPTION 'Legacy closed army role found; resolve it before applying the single-role migration';
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.ekip_ordu_otomatik_rol(p_irk text,p_asker jsonb)
RETURNS TABLE(saldiri boolean,savunma boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE v_atk numeric:=0; v_di numeric:=0; v_dc numeric:=0; v_def numeric:=0;
BEGIN
  SELECT coalesce(sum(u.adet*s.saldiri),0),coalesce(sum(u.adet*s.savunma_yaya),0),coalesce(sum(u.adet*s.savunma_atli),0)
  INTO v_atk,v_di,v_dc
  FROM public.ekip_ordu_birim_istatistikleri s
  CROSS JOIN LATERAL (
    SELECT e.value::numeric AS adet FROM unnest(s.anahtarlar) WITH ORDINALITY k(anahtar,sira)
    JOIN jsonb_each_text(coalesce(p_asker,'{}'::jsonb)) e ON e.key=k.anahtar
    WHERE e.value ~ '^[0-9]+$' ORDER BY k.sira LIMIT 1
  ) u
  WHERE s.irk=p_irk AND s.birim_turu NOT IN ('scout','settler');
  v_def:=(v_di+v_dc)/2;

  -- One automatic recommendation only; ties deterministically favor attack.
  RETURN QUERY SELECT v_atk>=v_def,v_def>v_atk;
END $$;

UPDATE public.ordular o SET
  ekip_auto_saldiri=(SELECT r.saldiri FROM public.ekip_ordu_otomatik_rol(o.irk,o.asker_verileri) r),
  ekip_auto_savunma=(SELECT r.savunma FROM public.ekip_ordu_otomatik_rol(o.irk,o.asker_verileri) r)
WHERE o.group_id IS NOT NULL;

COMMIT;
