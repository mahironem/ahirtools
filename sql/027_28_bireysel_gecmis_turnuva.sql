-- Bireysel ordu geçmişinin yeni snapshot'larına Turnuva Yeri ekler.
-- Mevcut çalışan fonksiyonun diğer davranışları ve grup kayıtları korunur.
BEGIN;
SET LOCAL lock_timeout = '5s';
DO $migration$
DECLARE
  original text;
  marker constant text := 'jsonb_build_object(';
  replacement constant text := 'CASE WHEN rec.group_id IS NULL THEN jsonb_build_object(''turnuva_yeri'', rec.turnuva_yeri) ELSE ''{}''::jsonb END || jsonb_build_object(';
BEGIN
  SELECT pg_get_functiondef('public.ordu_gecmisi_kaydet()'::regprocedure) INTO original;
  IF position('''turnuva_yeri''' IN original)>0 THEN
    RAISE EXCEPTION 'Turnuva Yeri zaten mevcut; migration yeniden uygulanamaz';
  END IF;
  IF position('''son_guncelleme'', rec.son_guncelleme' IN original)=0
     OR (length(original)-length(replace(original,marker,'')))/length(marker)<>1
     OR position('rec.group_id' IN original)=0 THEN
    RAISE EXCEPTION 'Geçmiş fonksiyonu beklenen sürümde değil; hiçbir değişiklik yapılmadı';
  END IF;
  EXECUTE replace(original, marker, replacement);
END
$migration$;
COMMIT;
