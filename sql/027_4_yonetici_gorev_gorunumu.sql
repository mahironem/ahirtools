BEGIN;
SET LOCAL lock_timeout = '5s';

-- An existing over-capacity group needs an explicit resolution before migration.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.gruplar g
    JOIN public.kullanici_paketleri k ON k.user_id = g.owner_id
    JOIN public.uyelik_paketleri p ON p.code = k.plan_code
    WHERE (SELECT count(*) FROM public.grup_uyeleri u
           WHERE u.group_id = g.id AND u.user_id <> g.owner_id AND u.can_plan)
          > p.delegated_planner_limit
  ) THEN
    RAISE EXCEPTION 'Üç yönetici sınırını aşan grup var; otomatik yetki kaldırılmadı';
  END IF;
END $$;

UPDATE public.grup_uyeleri u
SET role = 'manager', delegated_plan = true
FROM public.gruplar g
WHERE u.group_id = g.id AND u.user_id <> g.owner_id AND u.can_plan;

CREATE OR REPLACE FUNCTION public.grup_planlama_izni_ver_internal(
  p_group_id uuid, p_user_id uuid, p_can_plan boolean
) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_user uuid := auth.uid();
  v_group public.gruplar%ROWTYPE;
  v_limit integer;
  v_starts timestamptz;
  v_expires timestamptz;
BEGIN
  IF v_user IS NULL OR p_can_plan IS NULL THEN
    RAISE EXCEPTION 'Geçersiz yetkilendirme isteği.' USING ERRCODE = '42501';
  END IF;
  UPDATE public.gruplar g SET name = g.name
  WHERE g.id = p_group_id AND g.closed_at IS NULL AND g.owner_id = v_user
  RETURNING g.* INTO v_group;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Planlama yetkisi verme hakkınız yok.' USING ERRCODE = '42501';
  END IF;
  IF p_user_id IS NULL OR p_user_id = v_user OR NOT EXISTS (
    SELECT 1 FROM public.grup_uyeleri u JOIN public.profiller p ON p.id = u.user_id
    WHERE u.group_id = p_group_id AND u.user_id = p_user_id
  ) THEN
    RAISE EXCEPTION 'Geçerli bir grup üyesi seçilmelidir.' USING ERRCODE = '22023';
  END IF;
  IF NOT p_can_plan THEN
    UPDATE public.grup_uyeleri SET role = 'member', can_plan = false, delegated_plan = false
    WHERE group_id = p_group_id AND user_id = p_user_id;
    RETURN false;
  END IF;
  PERFORM 1 FROM public.game_worlds
  WHERE id = v_group.world_id AND status = 'active' AND sync_enabled AND map_radius = 200
  FOR SHARE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Oyun dünyası aktif değil.' USING ERRCODE = '42501';
  END IF;
  SELECT p.delegated_planner_limit, k.starts_at, k.expires_at
  INTO v_limit, v_starts, v_expires
  FROM public.kullanici_paketleri k
  JOIN public.uyelik_paketleri p ON p.code = k.plan_code
  WHERE k.user_id = v_user AND p.group_limit > 0 FOR SHARE OF k, p;
  IF NOT FOUND OR v_starts > clock_timestamp() OR v_expires <= clock_timestamp() THEN
    RAISE EXCEPTION 'Aktif grup aboneliği gerekli.' USING ERRCODE = '42501';
  END IF;
  IF (SELECT count(*) FROM public.grup_uyeleri
      WHERE group_id = p_group_id AND can_plan AND user_id <> v_user AND user_id <> p_user_id)
      >= v_limit THEN
    RAISE EXCEPTION 'Ek planlama kontenjanı dolu.' USING ERRCODE = '42501';
  END IF;
  UPDATE public.grup_uyeleri SET role = 'manager', can_plan = true, delegated_plan = true
  WHERE group_id = p_group_id AND user_id = p_user_id;
  RETURN true;
END $$;

CREATE OR REPLACE FUNCTION public.grup_planlama_hakki(p_group_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.gruplar g
    JOIN public.grup_uyeleri u ON u.group_id = g.id
    JOIN public.profiller pr ON pr.id = u.user_id
    JOIN public.game_worlds w ON w.id = g.world_id
    JOIN public.kullanici_paketleri k ON k.user_id = g.owner_id
    JOIN public.uyelik_paketleri p ON p.code = k.plan_code
    WHERE g.id = p_group_id AND g.closed_at IS NULL AND u.user_id = auth.uid()
      AND u.can_plan AND u.role = 'manager'
      AND w.status = 'active' AND w.sync_enabled AND w.map_radius = 200
      AND p.group_limit > 0 AND k.starts_at <= statement_timestamp()
      AND statement_timestamp() < k.expires_at
      AND (u.user_id = g.owner_id OR (u.delegated_plan AND
        (SELECT count(*) FROM public.grup_uyeleri du
         WHERE du.group_id = g.id AND du.user_id <> g.owner_id AND du.can_plan)
          <= p.delegated_planner_limit))
  );
$$;

-- Package changes no longer release group manager seats.
CREATE OR REPLACE FUNCTION public.pro_kontenjanini_bosalt()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.user_id = OLD.user_id
    AND NEW.plan_code = OLD.plan_code AND NEW.starts_at = OLD.starts_at
    AND NEW.expires_at = OLD.expires_at THEN RETURN NEW; END IF;
  IF NEW.starts_at > clock_timestamp() THEN
    RAISE EXCEPTION 'İleri tarihli paket ataması henüz desteklenmiyor.';
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.pro_paket_degisikligi()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  RETURN NEW;
END $$;

CREATE FUNCTION public.grup_gorevleri_yetkili(p_grup uuid)
RETURNS SETOF public.operasyonlar LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT o.* FROM public.operasyonlar o
  JOIN public.gruplar g ON (g.id,g.world_id) = (o.group_id,o.world_id)
  JOIN public.game_worlds w ON w.id = g.world_id
  JOIN public.kullanici_paketleri k ON k.user_id = g.owner_id
  JOIN public.uyelik_paketleri p ON p.code = k.plan_code
  WHERE g.id = p_grup AND g.closed_at IS NULL AND public.grup_planlama_hakki(p_grup)
    AND w.status = 'active' AND w.sync_enabled AND w.map_radius = 200
    AND p.group_limit > 0 AND k.starts_at <= statement_timestamp()
    AND statement_timestamp() < k.expires_at
  ORDER BY o.cikis_saati, o.id;
$$;
REVOKE ALL ON FUNCTION public.grup_gorevleri_yetkili(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.grup_gorevleri_yetkili(uuid) TO authenticated;
COMMIT;
