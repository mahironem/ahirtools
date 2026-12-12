-- Remove the Ordu Ekle self-history feature without touching shared archive data.
BEGIN;
SET LOCAL lock_timeout='5s';

REVOKE ALL ON FUNCTION public.grup_kendi_ordu_gecmisi(uuid) FROM PUBLIC,anon,authenticated;
DROP FUNCTION public.grup_kendi_ordu_gecmisi(uuid);

COMMIT;
