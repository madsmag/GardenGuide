-- Køkkenhaven: database til login, flere haver og deling.
-- Kør hele filen i Supabase: SQL Editor -> New query -> indsæt -> Run.
-- Kan køres igen uden at slette data.

create table if not exists public.gardens (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Min køkkenhave',
  settings jsonb not null default '{}'::jsonb,
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.garden_members (
  garden_id uuid not null references public.gardens(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','editor','viewer')),
  email text,
  created_at timestamptz not null default now(),
  primary key (garden_id, user_id)
);

-- Bede, plantninger, egne afgrøder og egne opgaver gemmes som rækker med JSON.
create table if not exists public.garden_items (
  garden_id uuid not null references public.gardens(id) on delete cascade,
  kind text not null check (kind in ('bed','planting','crop','task')),
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (garden_id, kind, id)
);

create table if not exists public.invites (
  token text primary key default replace(gen_random_uuid()::text, '-', ''),
  garden_id uuid not null references public.gardens(id) on delete cascade,
  role text not null check (role in ('editor','viewer')),
  created_by uuid not null default auth.uid() references auth.users(id),
  expires_at timestamptz not null default now() + interval '14 days',
  revoked boolean not null default false
);

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = public as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists garden_items_touch on public.garden_items;
create trigger garden_items_touch before update on public.garden_items
  for each row execute function public.touch_updated_at();

-- Hjælpefunktioner til rettigheder (kører med fuld adgang, så reglerne ikke løber i ring).
create or replace function public.is_member(g uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from garden_members where garden_id = g and user_id = auth.uid())
$$;
create or replace function public.can_edit(g uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from garden_members where garden_id = g and user_id = auth.uid() and role in ('owner','editor'))
$$;
create or replace function public.is_owner(g uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from garden_members where garden_id = g and user_id = auth.uid() and role = 'owner')
$$;

alter table public.gardens enable row level security;
alter table public.garden_members enable row level security;
alter table public.garden_items enable row level security;
alter table public.invites enable row level security;

-- Haver: medlemmer kan se, ejer og redaktører kan rette, kun ejeren kan slette.
drop policy if exists gardens_select on public.gardens;
create policy gardens_select on public.gardens for select to authenticated using (public.is_member(id));
drop policy if exists gardens_update on public.gardens;
create policy gardens_update on public.gardens for update to authenticated using (public.can_edit(id)) with check (public.can_edit(id));
drop policy if exists gardens_delete on public.gardens;
create policy gardens_delete on public.gardens for delete to authenticated using (public.is_owner(id));

-- Medlemmer: alle i haven kan se hinanden. Ejeren kan ændre roller og fjerne andre. Man kan altid forlade en have, man ikke ejer.
drop policy if exists members_select on public.garden_members;
create policy members_select on public.garden_members for select to authenticated using (public.is_member(garden_id));
drop policy if exists members_update on public.garden_members;
create policy members_update on public.garden_members for update to authenticated
  using (public.is_owner(garden_id) and user_id <> auth.uid())
  with check (role in ('editor','viewer'));
drop policy if exists members_delete on public.garden_members;
create policy members_delete on public.garden_members for delete to authenticated
  using ((public.is_owner(garden_id) and user_id <> auth.uid()) or (user_id = auth.uid() and role <> 'owner'));

-- Indhold: medlemmer kan læse, ejer og redaktører kan skrive.
drop policy if exists items_select on public.garden_items;
create policy items_select on public.garden_items for select to authenticated using (public.is_member(garden_id));
drop policy if exists items_insert on public.garden_items;
create policy items_insert on public.garden_items for insert to authenticated with check (public.can_edit(garden_id));
drop policy if exists items_update on public.garden_items;
create policy items_update on public.garden_items for update to authenticated using (public.can_edit(garden_id)) with check (public.can_edit(garden_id));
drop policy if exists items_delete on public.garden_items;
create policy items_delete on public.garden_items for delete to authenticated using (public.can_edit(garden_id));

-- Invitationer: kun ejeren kan se og lave dem.
drop policy if exists invites_all on public.invites;
create policy invites_all on public.invites for all to authenticated
  using (public.is_owner(garden_id)) with check (public.is_owner(garden_id) and created_by = auth.uid());

-- Opret en have og gør den, der opretter, til ejer.
create or replace function public.create_garden(p_name text, p_settings jsonb default '{}'::jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare gid uuid;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  insert into gardens(name, settings, created_by) values (coalesce(nullif(trim(p_name), ''), 'Min køkkenhave'), coalesce(p_settings, '{}'::jsonb), auth.uid())
    returning id into gid;
  insert into garden_members(garden_id, user_id, role, email) values (gid, auth.uid(), 'owner', auth.jwt() ->> 'email');
  return gid;
end $$;

-- Tag imod en invitation. Har man allerede adgang, beholder man sin rolle.
create or replace function public.accept_invite(p_token text) returns uuid
language plpgsql security definer set search_path = public as $$
declare inv invites%rowtype;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  select * into inv from invites where token = p_token and not revoked and expires_at > now();
  if not found then raise exception 'invalid_invite'; end if;
  insert into garden_members(garden_id, user_id, role, email)
    values (inv.garden_id, auth.uid(), inv.role, auth.jwt() ->> 'email')
    on conflict (garden_id, user_id) do nothing;
  return inv.garden_id;
end $$;

-- Viser havens navn og rolle på en invitation, før man er logget ind.
create or replace function public.invite_info(p_token text) returns jsonb
language sql security definer stable set search_path = public as $$
  select jsonb_build_object('garden_name', g.name, 'role', i.role)
  from invites i join gardens g on g.id = i.garden_id
  where i.token = p_token and not i.revoked and i.expires_at > now()
$$;

revoke all on function public.create_garden(text, jsonb) from public, anon;
revoke all on function public.accept_invite(text) from public, anon;
grant execute on function public.create_garden(text, jsonb) to authenticated;
grant execute on function public.accept_invite(text) to authenticated;
grant execute on function public.invite_info(text) to anon, authenticated;
revoke all on function public.is_member(uuid), public.can_edit(uuid), public.is_owner(uuid) from public, anon;
revoke all on function public.invite_info(text) from public;
grant execute on function public.is_member(uuid), public.can_edit(uuid), public.is_owner(uuid) to authenticated;
grant select, insert, update, delete on public.gardens, public.garden_members, public.garden_items, public.invites to authenticated;

-- Live opdatering mellem enheder og brugere.
do $$ begin
  begin alter publication supabase_realtime add table public.garden_items; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.gardens; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.garden_members; exception when duplicate_object then null; end;
end $$;

-- Hvis databasen blev oprettet før egne opgaver fandtes, tillad den nye type:
alter table public.garden_items drop constraint if exists garden_items_kind_check;
alter table public.garden_items add constraint garden_items_kind_check check (kind in ('bed','planting','crop','task'));
