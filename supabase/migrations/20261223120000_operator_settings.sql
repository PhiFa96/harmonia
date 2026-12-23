-- Betreiberangaben über ein Admin-Konto pflegen (ADR 0093).
-- Admins werden ausschließlich serverseitig eingetragen (SQL-Editor oder Service-Rolle).
create table public.operator_admins (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table public.operator_admins enable row level security;
revoke all on public.operator_admins from public,anon,authenticated;
grant all on public.operator_admins to service_role;

-- Eine Zeile mit dem aktuellen Stand; Form und Format prüft die Function mit validateOperatorConfig.
create table public.operator_settings (
 id smallint primary key default 1 check(id=1),
 config jsonb not null check(jsonb_typeof(config)='object' and config->>'version'='1'),
 revision integer not null default 1 check(revision>0),
 updated_at timestamptz not null default now(),
 updated_by uuid references auth.users(id) on delete set null
);
alter table public.operator_settings enable row level security;
revoke all on public.operator_settings from public,anon,authenticated;
grant all on public.operator_settings to service_role;

-- Verlauf jeder Änderung, damit sich frühere Impressumsangaben belegen lassen.
create table public.operator_settings_history (
 revision integer primary key,
 config jsonb not null,
 changed_at timestamptz not null,
 changed_by uuid references auth.users(id) on delete set null
);
alter table public.operator_settings_history enable row level security;
revoke all on public.operator_settings_history from public,anon,authenticated;
grant all on public.operator_settings_history to service_role;

create function public.is_operator_admin(actor uuid) returns boolean
language sql stable security definer set search_path=public,pg_temp as $$
 select actor is not null and exists(select 1 from operator_admins where user_id=actor)
$$;
revoke all on function public.is_operator_admin(uuid) from public,anon,authenticated;
grant execute on function public.is_operator_admin(uuid) to service_role;

-- Speichert atomar, nur für Admins und nur gegen den erwarteten Stand (0 = noch kein Eintrag).
create function public.save_operator_settings(actor uuid,next jsonb,expected integer) returns jsonb
language plpgsql security definer set search_path=public,pg_temp as $$
declare current_row operator_settings; result operator_settings;
begin
 if not is_operator_admin(actor) then raise exception 'Operator admin required' using errcode='42501';end if;
 if jsonb_typeof(next) is distinct from 'object' or next->>'version' is distinct from '1' then
  raise exception 'Invalid operator settings' using errcode='22023';
 end if;
 perform pg_advisory_xact_lock(hashtextextended('operator_settings',1));
 select * into current_row from operator_settings where id=1;
 if coalesce(current_row.revision,0)<>expected then
  raise exception 'Operator settings conflict' using errcode='40001';
 end if;
 if found then
  update operator_settings set config=next,revision=revision+1,updated_at=now(),updated_by=actor
   where id=1 returning * into result;
 else
  insert into operator_settings(id,config,updated_by) values(1,next,actor) returning * into result;
 end if;
 insert into operator_settings_history(revision,config,changed_at,changed_by)
  values(result.revision,result.config,result.updated_at,actor);
 return jsonb_build_object('revision',result.revision,
  'updatedAt',to_char(result.updated_at at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'));
end $$;
revoke all on function public.save_operator_settings(uuid,jsonb,integer) from public,anon,authenticated;
grant execute on function public.save_operator_settings(uuid,jsonb,integer) to service_role;
