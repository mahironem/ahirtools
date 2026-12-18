-- Yeni grup geçmişi anlık görüntülerinde Turnuva Yeri; geçmiş değerler geriye doldurulmaz.
BEGIN;
SET LOCAL lock_timeout = '5s';
DO $migration$
DECLARE
  original text;
  marker constant text := 'CASE WHEN rec.group_id IS NULL THEN jsonb_build_object(''turnuva_yeri'', rec.turnuva_yeri) ELSE ''{}''::jsonb END';
  trigger_definition text;
BEGIN
  SELECT pg_get_functiondef('public.ordu_gecmisi_kaydet()'::regprocedure) INTO original;
  SELECT pg_get_triggerdef(oid) INTO trigger_definition FROM pg_trigger
    WHERE tgrelid='public.ordular'::regclass AND tgname='ordu_gecmisi_trigger' AND NOT tgisinternal AND tgenabled='O';
  IF original IS NULL OR (length(original)-length(replace(original,marker,'')))/length(marker)<>1
     OR trigger_definition IS DISTINCT FROM 'CREATE TRIGGER ordu_gecmisi_trigger AFTER INSERT OR DELETE OR UPDATE OF asker_verileri ON public.ordular FOR EACH ROW EXECUTE FUNCTION ordu_gecmisi_kaydet()' THEN
    RAISE EXCEPTION 'Geçmiş fonksiyonu veya tetikleyici beklenen sürümde değil; işlem yapılmadı';
  END IF;
  EXECUTE replace(original,marker,'jsonb_build_object(''turnuva_yeri'', rec.turnuva_yeri)');
END
$migration$;
DROP TRIGGER ordu_gecmisi_trigger ON public.ordular;
CREATE TRIGGER ordu_gecmisi_trigger AFTER INSERT OR DELETE OR UPDATE OF asker_verileri, turnuva_yeri
ON public.ordular FOR EACH ROW EXECUTE FUNCTION public.ordu_gecmisi_kaydet();
COMMIT;
