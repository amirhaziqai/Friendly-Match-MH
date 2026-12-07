create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date not null default current_date,
  club_a text not null,
  club_b text not null,
  logo_a text,
  logo_b text,
  categories jsonb not null default '[]'::jsonb,
  matches jsonb not null default '[]'::jsonb,
  court_names text[] not null default array['Court 1', 'Court 2']::text[],
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
alter table public.events add column if not exists court_names text[] not null default array['Court 1', 'Court 2']::text[];
alter table public.events add column if not exists event_date date;
update public.events set event_date = created_at::date where event_date is null;
alter table public.events alter column event_date set default current_date;
alter table public.events alter column event_date set not null;
alter table public.events add column if not exists theme text not null default 'light';
create table if not exists public.event_hosts (
  event_id uuid references public.events(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  primary key (event_id, user_id)
);
create or replace function public.claim_event_creator() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.event_hosts(event_id,user_id) values(new.id,new.created_by); return new; end; $$;
drop trigger if exists event_creator_host on public.events;
create trigger event_creator_host after insert on public.events for each row execute function public.claim_event_creator();
alter table public.events enable row level security;
alter table public.event_hosts enable row level security;
drop policy if exists "Public can view events" on public.events;
create policy "Public can view events" on public.events for select using (true);
drop policy if exists "Signed in users create events" on public.events;
create policy "Signed in users create events" on public.events for insert to authenticated with check (auth.uid()=created_by);
drop policy if exists "Hosts update events" on public.events;
create policy "Hosts update events" on public.events for update to authenticated using (exists(select 1 from public.event_hosts h where h.event_id=id and h.user_id=auth.uid())) with check (exists(select 1 from public.event_hosts h where h.event_id=id and h.user_id=auth.uid()));
drop policy if exists "Hosts delete events" on public.events;
create policy "Hosts delete events" on public.events for delete to authenticated using (exists(select 1 from public.event_hosts h where h.event_id=id and h.user_id=auth.uid()));
drop policy if exists "Hosts view own memberships" on public.event_hosts;
create policy "Hosts view own memberships" on public.event_hosts for select to authenticated using (user_id=auth.uid());
grant select on public.events to anon, authenticated;
grant insert, update, delete on public.events to authenticated;
grant select on public.event_hosts to authenticated;
-- Publish event changes so player pages refresh immediately when the host saves a result.
do $$ begin
  alter publication supabase_realtime add table public.events;
exception when duplicate_object then null;
end $$;



