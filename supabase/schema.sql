-- Dubai trip app: run once in Supabase > SQL Editor (safe to run again).
-- One shared trip: every email in trip_members sees and edits the same expenses, checklist and wishlist.
-- The phones are the source of truth; Supabase keeps the shared copy and pushes live updates.

-- 1) Who is in the trip. >>> EDIT THE TWO EMAILS BELOW BEFORE RUNNING <<<
create table if not exists public.trip_members (email text primary key);
alter table public.trip_members enable row level security; -- no policies: not readable from the app
insert into public.trip_members (email) values
  (lower('SEU_EMAIL@exemplo.com')),
  (lower('EMAIL_DA_NAMORADA@exemplo.com'))
on conflict do nothing;

create or replace function public.is_trip_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.trip_members where email = lower(auth.jwt() ->> 'email'))
$$;
grant execute on function public.is_trip_member() to authenticated;

-- 2) Shared records (expenses + small item state). Last write wins per record.
create table if not exists public.trip_records (
  kind text not null check (kind in ('expense', 'state')),
  id text not null,
  data jsonb not null,
  updated_at bigint not null,            -- ms since epoch, set by the phone that made the change
  updated_by uuid default auth.uid(),
  server_updated_at timestamptz not null default now(),
  primary key (kind, id)
);
create index if not exists trip_records_pull_idx on public.trip_records (server_updated_at);

alter table public.trip_records enable row level security;
drop policy if exists "trip members" on public.trip_records;
create policy "trip members" on public.trip_records
  for all to authenticated
  using (public.is_trip_member())
  with check (public.is_trip_member());

-- Keep the newest version: an older edit arriving late (phone was offline) never overwrites a newer one.
create or replace function public.trip_records_lww() returns trigger language plpgsql as $$
begin
  if tg_op = 'UPDATE' and new.updated_at < old.updated_at then
    return null; -- skip this update
  end if;
  new.server_updated_at = now();
  new.updated_by = auth.uid();
  return new;
end $$;
drop trigger if exists trip_records_lww on public.trip_records;
create trigger trip_records_lww before insert or update on public.trip_records
  for each row execute function public.trip_records_lww();

-- Live updates to the other phone.
do $$ begin
  alter publication supabase_realtime add table public.trip_records;
exception when duplicate_object then null; end $$;

-- 3) Receipt photos: private bucket, one shared folder, members only.
insert into storage.buckets (id, name, public) values ('receipts', 'receipts', false)
  on conflict (id) do nothing;
drop policy if exists "own receipts" on storage.objects;
drop policy if exists "trip receipts" on storage.objects;
create policy "trip receipts" on storage.objects
  for all to authenticated
  using (bucket_id = 'receipts' and (storage.foldername(name))[1] = 'trip' and public.is_trip_member())
  with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = 'trip' and public.is_trip_member());

-- To add or remove someone later:
--   insert into public.trip_members values (lower('alguem@exemplo.com'));
--   delete from public.trip_members where email = lower('alguem@exemplo.com');
