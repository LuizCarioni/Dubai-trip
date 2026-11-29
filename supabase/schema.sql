-- Dubai trip app: run once in Supabase > SQL Editor.
-- One generic table: the phone is the source of truth, Supabase is backup + second-device copy.

create table if not exists public.records (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  kind text not null check (kind in ('expense', 'state')),
  data jsonb not null,
  updated_at bigint not null,          -- ms since epoch, set by the phone
  server_updated_at timestamptz not null default now(),
  primary key (user_id, kind, id)
);

create index if not exists records_pull_idx on public.records (user_id, server_updated_at);

alter table public.records enable row level security;

drop policy if exists "own rows" on public.records;
create policy "own rows" on public.records
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create or replace function public.touch_server_updated_at() returns trigger language plpgsql as $$
begin new.server_updated_at = now(); return new; end $$;

drop trigger if exists records_touch on public.records;
create trigger records_touch before insert or update on public.records
  for each row execute function public.touch_server_updated_at();

-- Receipt photos: private bucket, one folder per user.
insert into storage.buckets (id, name, public) values ('receipts', 'receipts', false)
  on conflict (id) do nothing;

drop policy if exists "own receipts" on storage.objects;
create policy "own receipts" on storage.objects
  for all to authenticated
  using (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text);
