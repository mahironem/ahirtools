-- 26.3: personal ownership and history regression. Test DB only.
BEGIN;
DO $$
DECLARE v_admin uuid; v_member uuid; v_table text; v_count bigint; v_wrong bigint;
BEGIN
    SELECT id INTO STRICT v_admin FROM public.profiller WHERE rol = 'admin';
    SELECT id INTO STRICT v_member FROM auth.users WHERE email = 'testuye@ahirtools.com';
    PERFORM set_config('ahir.test_admin', v_admin::text, true);
    PERFORM set_config('ahir.test_member', v_member::text, true);
    FOREACH v_table IN ARRAY ARRAY['ordular','rakipler','operasyonlar','oyuncu_notlari','ordu_gecmisi']
    LOOP
        EXECUTE format('SELECT count(*) FROM public.%I WHERE owner_id IS DISTINCT FROM $1 OR group_id IS NOT NULL',v_table)
          INTO v_wrong USING v_admin;
        IF v_wrong <> 0 THEN RAISE EXCEPTION 'Eski kayıt sahipliği hatalı: %',v_table; END IF;
        EXECUTE format('SELECT count(*) FROM public.%I',v_table) INTO v_count;
        PERFORM set_config('ahir.count_' || v_table,v_count::text,true);
    END LOOP;
    IF EXISTS (SELECT 1 FROM public.ordular WHERE id IN (-900026,-900027))
       OR EXISTS (SELECT 1 FROM public.ordu_gecmisi WHERE army_id IN (-900026,-900027))
    THEN RAISE EXCEPTION 'Test kayıt kimliği kullanımda.'; END IF;
END; $$;
SET LOCAL ROLE authenticated;
DO $$
DECLARE
    v_admin uuid := current_setting('ahir.test_admin')::uuid;
    v_member uuid := current_setting('ahir.test_member')::uuid;
    v_world uuid := '6e00bf4f-3c9a-47da-bda8-dd17646a942f';
    v_table text; v_count bigint; v_owner uuid;
BEGIN
    PERFORM set_config('request.jwt.claim.sub',v_admin::text,true);
    FOREACH v_table IN ARRAY ARRAY['ordular','rakipler','operasyonlar','oyuncu_notlari','ordu_gecmisi']
    LOOP
        EXECUTE format('SELECT count(*) FROM public.%I',v_table) INTO v_count;
        IF v_count <> current_setting('ahir.count_' || v_table)::bigint
        THEN RAISE EXCEPTION 'Yönetici kayıtları göremiyor: %',v_table; END IF;
    END LOOP;
    INSERT INTO public.ordular(id,world_id,kullanici_adi,koy_adi,x_koordinat,y_koordinat,irk,asker_verileri)
    VALUES(-900026,v_world,'ABC Güvenlik Testi','Test Köyü',10,10,'Cermen','{}'::jsonb)
    RETURNING owner_id INTO v_owner;
    IF v_owner IS DISTINCT FROM v_admin THEN RAISE EXCEPTION 'Otomatik sahiplik testi başarısız.'; END IF;
    BEGIN
        INSERT INTO public.ordular(id,world_id,owner_id,kullanici_adi,koy_adi,x_koordinat,y_koordinat,irk)
        VALUES(-900027,v_world,v_member,'Yetkisiz Test','Test Köyü',10,10,'Cermen');
        RAISE EXCEPTION 'Başka kullanıcı adına kayıt oluşturuldu.';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    BEGIN
        UPDATE public.ordular SET owner_id=v_member WHERE id=-900026;
        RAISE EXCEPTION 'Sahiplik değiştirildi.';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    BEGIN
        UPDATE public.ordular SET world_id='2c2f0d28-fa81-4305-8d4b-774ddde746ec' WHERE id=-900026;
        RAISE EXCEPTION 'Kayıt dünyası değiştirildi.';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    PERFORM set_config('request.jwt.claim.sub',v_member::text,true);
    FOREACH v_table IN ARRAY ARRAY['ordular','rakipler','operasyonlar','oyuncu_notlari','ordu_gecmisi']
    LOOP
        EXECUTE format('SELECT count(*) FROM public.%I',v_table) INTO v_count;
        IF v_count <> 0 THEN RAISE EXCEPTION 'Yetkisiz veri erişimi: %',v_table; END IF;
    END LOOP;
    PERFORM set_config('request.jwt.claim.sub',v_admin::text,true);
    UPDATE public.ordular SET asker_verileri='{"test":100}'::jsonb WHERE id=-900026;
    DELETE FROM public.ordular WHERE id=-900026;
    SELECT count(DISTINCT event_type) INTO v_count FROM public.ordu_gecmisi
    WHERE army_id=-900026 AND owner_id=v_admin AND group_id IS NULL AND world_id=v_world
      AND event_type IN ('insert','update','delete');
    IF v_count <> 3 THEN RAISE EXCEPTION 'Ordu geçmişi sahiplik testi başarısız.'; END IF;
END; $$;
RESET ROLE;
SELECT 'BAŞARILI' AS eski_kayit_sahipligi,
 'BAŞARILI' AS yonetici_erisimi, 'BAŞARILI' AS otomatik_sahiplik,
 'BAŞARILI' AS sahte_sahiplik_engeli, 'BAŞARILI' AS sahiplik_degistirme_engeli,
 'BAŞARILI' AS dunya_degistirme_engeli, 'BAŞARILI' AS yetkisiz_veri_erisimi_engeli,
 'BAŞARILI' AS ordu_gecmisi, 8 AS tamamlanan_test;
ROLLBACK;
