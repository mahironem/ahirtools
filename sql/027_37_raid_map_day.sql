-- One consistent, read-only statement per public map day. No user tables.
begin;
do $$
begin
  if (select count(*) from pg_class where oid in
    ('public.game_worlds'::regclass,'public.map_snapshots'::regclass,'public.map_villages'::regclass)
    and relrowsecurity) <> 3 then raise exception 'Missing RLS'; end if;
end $$;

create function public.raid_map_day(p_world uuid, p_version uuid, p_day date, p_compact boolean)
returns json language sql stable security invoker set search_path = '' as $$
  select json_build_object('id',s.id,'date',s.snapshot_date,'count',s.village_count,
    'villages',(select json_agg(case when p_compact
      then json_build_array(v.village_id,v.player_id,v.population)
      else json_build_array(v.village_id,v.player_id,v.population,v.x,v.y,v.tribe,
        v.village_name,v.player_name,v.alliance_id,v.alliance_tag,v.is_capital)
      end order by v.village_id)
      from public.map_villages v where v.snapshot_id=s.id))
  from (
    select m.id,m.snapshot_date,m.village_count from public.map_snapshots m
    join public.game_worlds w on w.id=m.world_id
    where m.world_id=p_world and m.status='ready' and w.status='active'
      and w.sync_enabled and w.map_radius=200
    order by m.snapshot_date desc limit 8
  ) s where s.id=p_version and s.snapshot_date=p_day and s.village_count between 1 and 100000
$$;
revoke all on function public.raid_map_day(uuid,uuid,date,boolean) from public,anon,authenticated;
grant execute on function public.raid_map_day(uuid,uuid,date,boolean) to service_role;
do $$
declare
  fn regprocedure := 'public.raid_map_day(uuid,uuid,date,boolean)'::regprocedure;
begin
  if has_function_privilege('anon',fn,'execute') or has_function_privilege('authenticated',fn,'execute')
    or not has_function_privilege('service_role',fn,'execute') then raise exception 'Unexpected permissions'; end if;
end $$;
notify pgrst, 'reload schema';
commit;
