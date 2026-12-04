-- Read-only schema audit before personal/group data isolation.
WITH target AS (
    SELECT unnest(ARRAY[
        'profiller', 'ordular', 'rakipler', 'operasyonlar',
        'oyuncu_notlari', 'ordu_gecmisi'
    ]) AS name
)
SELECT t.name AS tablo,
    (SELECT jsonb_agg(jsonb_build_object(
        'kolon', c.column_name,
        'tip', c.data_type,
        'nullable', c.is_nullable,
        'default', c.column_default,
        'identity', c.is_identity
    ) ORDER BY c.ordinal_position)
     FROM information_schema.columns c
     WHERE c.table_schema = 'public'
       AND c.table_name = t.name) AS kolonlar,
    (SELECT jsonb_agg(jsonb_build_object(
        'ad', c.conname,
        'tanim', pg_get_constraintdef(c.oid)
    ) ORDER BY c.conname)
     FROM pg_constraint c
     WHERE c.conrelid = to_regclass('public.' || t.name))
        AS kisitlar,
    (SELECT jsonb_agg(jsonb_build_object(
        'ad', p.policyname,
        'roller', p.roles,
        'islem', p.cmd,
        'using', p.qual,
        'check', p.with_check,
        'tur', p.permissive
    ) ORDER BY p.policyname)
     FROM pg_policies p
     WHERE p.schemaname = 'public' AND p.tablename = t.name)
        AS politikalar,
    (SELECT jsonb_agg(jsonb_build_object(
        'ad', g.tgname,
        'tanim', pg_get_triggerdef(g.oid),
        'fonksiyon', pg_get_functiondef(g.tgfoid)
    ) ORDER BY g.tgname)
     FROM pg_trigger g
     WHERE g.tgrelid = to_regclass('public.' || t.name)
       AND NOT g.tgisinternal) AS tetikleyiciler,
    (SELECT jsonb_agg(jsonb_build_object(
        'rol', a.grantee,
        'yetki', a.privilege_type
    ) ORDER BY a.grantee, a.privilege_type)
     FROM information_schema.table_privileges a
     WHERE a.table_schema = 'public' AND a.table_name = t.name
       AND a.grantee IN ('anon', 'authenticated', 'PUBLIC'))
        AS yetkiler,
    (SELECT c.relrowsecurity
     FROM pg_class c
     WHERE c.oid = to_regclass('public.' || t.name)) AS rls_aktif
FROM target t
ORDER BY t.name;
