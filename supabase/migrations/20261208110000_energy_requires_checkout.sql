create or replace function public.access_status(actor uuid) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare config access_policy; tier text; energy access_energy; capacity integer; seconds integer; ticks integer; clock timestamptz:=now();
begin
 if actor is null or not exists(select 1 from auth.users where id=actor) then raise exception 'Invalid actor';end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text,0));
 select * into strict config from access_policy where id;
 capacity:=(config.policy->>'energyCapacity')::integer; seconds:=(config.policy->>'energyRefillSeconds')::integer;
 if capacity not between 20 and 1000 or seconds not between 60 and 86400 then raise exception 'Invalid energy policy';end if;
 select case when exists(select 1 from entitlements where user_id=actor and entitlement='max' and active and expires_at>clock) then 'max'
 when exists(select 1 from entitlements where user_id=actor and entitlement='premium' and active and expires_at>clock) then 'premium' else 'free' end into tier;
 insert into access_energy values(actor,capacity,clock,config.revision) on conflict do nothing;
 select * into strict energy from access_energy where user_id=actor;
 if energy.revision<>config.revision then
  energy.balance:=least(capacity,energy.balance);energy.refilled_at:=greatest(clock,energy.refilled_at);energy.revision:=config.revision;
 else
  ticks:=floor(greatest(0,extract(epoch from clock-energy.refilled_at))/seconds)::integer;
  energy.balance:=least(capacity,energy.balance+ticks);
  energy.refilled_at:=case when energy.balance=capacity then greatest(clock,energy.refilled_at) else energy.refilled_at+make_interval(secs=>ticks*seconds) end;
 end if;
 update access_energy set balance=energy.balance,refilled_at=energy.refilled_at,revision=energy.revision where user_id=actor;
 return jsonb_build_object('revision',config.revision,'policy',config.policy,'tier',tier,
 'resetAt',to_char((energy.refilled_at+make_interval(secs=>seconds)) at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
 'fullAt',to_char((energy.refilled_at+make_interval(secs=>(capacity-energy.balance)*seconds)) at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
 'used',case when (config.policy->>'checkoutEnabled')::boolean then capacity-energy.balance else 0 end,
 'remaining',case when tier='free' and (config.policy->>'checkoutEnabled')::boolean then energy.balance else null end);
end $$;
create or replace function public.reserve_access(actor uuid,client_id text,source jsonb,cost integer,level integer) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare status jsonb; previous access_grants; reason text:='allowed';
begin
 if actor is null or not exists(select 1 from auth.users where id=actor) or cost is null or cost not between 1 and 200 or level is null or level not between 0 and 8 or jsonb_typeof(source) is distinct from 'object' then raise exception 'Invalid access source';end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text,0));
 status:=access_status(actor);
 select * into previous from access_grants where user_id=actor and access_grants.client_id=reserve_access.client_id;
 if found then
   if previous.source<>source or previous.exercise_count<>cost then reason:='conflict';end if;
 else
   if status->>'tier'='free' and level>(status->'policy'->>'freeMaxLevel')::integer then reason:='premium';
   elsif status->>'tier'='free' and status->>'remaining' is not null and cost>(status->>'remaining')::integer then reason:='limit';end if;
   if reason='allowed' then
    if status->>'tier'='free' and status->>'remaining' is not null then update access_energy set balance=balance-cost where user_id=actor;end if;
    insert into access_grants(user_id,client_id,source,exercise_count,tier) values(actor,client_id,source,cost,status->>'tier');
   end if;
 end if;
 return jsonb_build_object('allowed',reason='allowed','reason',reason,'status',access_status(actor),'id',client_id,'cost',cost);
end $$;
