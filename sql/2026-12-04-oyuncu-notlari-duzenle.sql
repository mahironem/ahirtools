-- Allow only the existing admin role to edit note text and delete notes.
-- Preserve original date, player/world identity and author.
BEGIN;
ALTER TABLE public.oyuncu_notlari ADD COLUMN IF NOT EXISTS updated_at timestamptz;
CREATE OR REPLACE FUNCTION public.oyuncu_notu_duzenleme_tarihi()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.oyuncu_notu_duzenleme_tarihi() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS oyuncu_notu_duzenleme_trigger ON public.oyuncu_notlari;
CREATE TRIGGER oyuncu_notu_duzenleme_trigger
BEFORE UPDATE OF note_text ON public.oyuncu_notlari
FOR EACH ROW EXECUTE FUNCTION public.oyuncu_notu_duzenleme_tarihi();
GRANT UPDATE (note_text), DELETE ON public.oyuncu_notlari TO authenticated;
DROP POLICY IF EXISTS oyuncu_notlari_admin_update ON public.oyuncu_notlari;
CREATE POLICY oyuncu_notlari_admin_update ON public.oyuncu_notlari FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiller p WHERE p.id = (SELECT auth.uid()) AND p.rol = 'admin'))
WITH CHECK (EXISTS (SELECT 1 FROM public.profiller p WHERE p.id = (SELECT auth.uid()) AND p.rol = 'admin'));
DROP POLICY IF EXISTS oyuncu_notlari_admin_delete ON public.oyuncu_notlari;
CREATE POLICY oyuncu_notlari_admin_delete ON public.oyuncu_notlari FOR DELETE TO authenticated
USING (EXISTS (SELECT 1 FROM public.profiller p WHERE p.id = (SELECT auth.uid()) AND p.rol = 'admin'));
COMMIT;
