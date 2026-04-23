-- Auth-ready setup for documents ownership
-- Run this in Supabase SQL Editor.

-- 1) Add owner column
alter table public.documents
add column if not exists user_id uuid references auth.users(id) on delete cascade;

-- 2) Backfill existing rows to a known user if needed (optional)
-- update public.documents
-- set user_id = 'PUT-USER-UUID-HERE'
-- where user_id is null;

-- 3) Enable RLS and owner-based policies
alter table public.documents enable row level security;

drop policy if exists "documents_select_own" on public.documents;
create policy "documents_select_own"
on public.documents
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "documents_insert_own" on public.documents;
create policy "documents_insert_own"
on public.documents
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "documents_update_own" on public.documents;
create policy "documents_update_own"
on public.documents
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "documents_delete_own" on public.documents;
create policy "documents_delete_own"
on public.documents
for delete
to authenticated
using (auth.uid() = user_id);
