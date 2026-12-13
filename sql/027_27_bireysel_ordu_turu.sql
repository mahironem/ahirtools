BEGIN;
SET LOCAL lock_timeout = '5s';

-- Personal-only army type override. NULL means use automatic troop-stat classification.
ALTER TABLE public.ordular
  ADD COLUMN IF NOT EXISTS bireysel_ordu_turu text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.ordular'::regclass
      AND conname = 'ordular_bireysel_ordu_turu_ck'
  ) THEN
    ALTER TABLE public.ordular
      ADD CONSTRAINT ordular_bireysel_ordu_turu_ck
      CHECK (
        bireysel_ordu_turu IS NULL
        OR (
          group_id IS NULL
          AND bireysel_ordu_turu IN ('attack', 'defense', 'hybrid')
        )
      ) NOT VALID;
  END IF;
END;
$$;

ALTER TABLE public.ordular
  VALIDATE CONSTRAINT ordular_bireysel_ordu_turu_ck;

GRANT SELECT (bireysel_ordu_turu), INSERT (bireysel_ordu_turu), UPDATE (bireysel_ordu_turu)
  ON TABLE public.ordular TO authenticated;

COMMIT;
