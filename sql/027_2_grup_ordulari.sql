BEGIN;
SET LOCAL lock_timeout='5s';

CREATE FUNCTION public.grup_ordusu_kaydet(p_grup uuid, p_ordu_id bigint, p_ordu jsonb)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
    v_user uuid := auth.uid();
    v_world uuid;
    v_ordu public.ordular%ROWTYPE;
    v_id bigint;
BEGIN
    SELECT g.world_id INTO v_world
    FROM public.gruplar g
    JOIN public.grup_uyeleri u ON u.group_id=g.id AND u.user_id=v_user
    JOIN public.profiller pr ON pr.id=u.user_id
    JOIN public.game_worlds w ON w.id=g.world_id
    JOIN public.kullanici_paketleri k ON k.user_id=g.owner_id
    JOIN public.uyelik_paketleri p ON p.code=k.plan_code
    WHERE g.id=p_grup AND g.closed_at IS NULL AND p.group_limit>0
      AND w.status='active' AND w.sync_enabled AND w.map_radius=200
      AND k.starts_at<=statement_timestamp() AND statement_timestamp()<k.expires_at
    FOR SHARE OF g,u,pr,w,k,p;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Aktif grup üyeliği gerekli' USING ERRCODE='42501';
    END IF;

    IF jsonb_typeof(p_ordu) IS DISTINCT FROM 'object' OR
        p_ordu - ARRAY['kullanici_adi','koy_adi','x_koordinat','y_koordinat',
            'irk','turnuva_yeri','guc_puani','asker_verileri','durum'] <> '{}'::jsonb THEN
        RAISE EXCEPTION 'Geçersiz ordu alanları' USING ERRCODE='22023';
    END IF;
    SELECT * INTO v_ordu FROM jsonb_populate_record(NULL::public.ordular,p_ordu);
    IF coalesce(btrim(v_ordu.kullanici_adi),'')='' OR coalesce(btrim(v_ordu.koy_adi),'')=''
       OR coalesce(btrim(v_ordu.irk),'')='' OR v_ordu.x_koordinat IS NULL OR v_ordu.y_koordinat IS NULL
       OR v_ordu.x_koordinat NOT BETWEEN -200 AND 200 OR v_ordu.y_koordinat NOT BETWEEN -200 AND 200
       OR jsonb_typeof(v_ordu.asker_verileri) IS DISTINCT FROM 'object' THEN
        RAISE EXCEPTION 'Geçersiz ordu bilgileri' USING ERRCODE='22023';
    END IF;

    IF p_ordu_id IS NULL THEN
        INSERT INTO public.ordular (group_id,world_id,owner_id,kullanici_adi,koy_adi,
            x_koordinat,y_koordinat,irk,turnuva_yeri,guc_puani,asker_verileri,durum)
        VALUES (p_grup,v_world,v_user,v_ordu.kullanici_adi,v_ordu.koy_adi,
            v_ordu.x_koordinat,v_ordu.y_koordinat,v_ordu.irk,coalesce(v_ordu.turnuva_yeri,0),
            coalesce(v_ordu.guc_puani,0),v_ordu.asker_verileri,coalesce(v_ordu.durum,'Aktif'))
        RETURNING id INTO v_id;
    ELSE
        UPDATE public.ordular o SET kullanici_adi=v_ordu.kullanici_adi,koy_adi=v_ordu.koy_adi,
            x_koordinat=v_ordu.x_koordinat,y_koordinat=v_ordu.y_koordinat,irk=v_ordu.irk,
            turnuva_yeri=coalesce(v_ordu.turnuva_yeri,o.turnuva_yeri),
            guc_puani=coalesce(v_ordu.guc_puani,o.guc_puani),asker_verileri=v_ordu.asker_verileri,
            durum=coalesce(v_ordu.durum,o.durum),son_guncelleme=statement_timestamp()
        WHERE o.id=p_ordu_id AND o.group_id=p_grup AND o.world_id=v_world AND o.owner_id=v_user
        RETURNING o.id INTO v_id;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Kendi grup ordunuzu seçin' USING ERRCODE='42501';
        END IF;
    END IF;
    RETURN v_id;
END $$;

CREATE FUNCTION public.grup_ordulari(p_grup uuid)
RETURNS SETOF public.ordular LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
    SELECT o.* FROM public.gruplar g
    JOIN public.grup_uyeleri viewer ON viewer.group_id=g.id AND viewer.user_id=auth.uid()
    JOIN public.profiller pr ON pr.id=viewer.user_id
    JOIN public.game_worlds w ON w.id=g.world_id
    JOIN public.kullanici_paketleri k ON k.user_id=g.owner_id
    JOIN public.uyelik_paketleri p ON p.code=k.plan_code
    JOIN public.ordular o ON (o.group_id,o.world_id)=(g.id,g.world_id)
    JOIN public.grup_uyeleri owner_membership ON owner_membership.group_id=g.id AND owner_membership.user_id=o.owner_id
    WHERE g.id=p_grup AND g.closed_at IS NULL AND p.group_limit>0
      AND w.status='active' AND w.sync_enabled AND w.map_radius=200
      AND k.starts_at<=statement_timestamp() AND statement_timestamp()<k.expires_at
      AND (o.owner_id=viewer.user_id OR (SELECT public.grup_planlama_hakki(p_grup)))
    ORDER BY o.id DESC;
$$;
REVOKE ALL ON FUNCTION public.grup_ordusu_kaydet(uuid,bigint,jsonb),public.grup_ordulari(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.grup_ordusu_kaydet(uuid,bigint,jsonb),public.grup_ordulari(uuid) TO authenticated;
COMMIT;
