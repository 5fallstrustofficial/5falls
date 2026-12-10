-- ============================================================================
-- 10. Security fixes (safe to re-run)
-- ============================================================================

-- Members may read their profile but not write it directly. All writes go
-- through the server, so nobody can set payment_completed or is_verified
-- on their own account.
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
revoke insert, update on public.profiles from anon, authenticated;

-- Keep announcements when their author's account is deleted
alter table public.announcements alter column user_id drop not null;
alter table public.announcements
  drop constraint if exists announcements_user_id_fkey;
alter table public.announcements
  add constraint announcements_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete set null;

-- Remembers which sample content was already inserted, so deleted items
-- don't reappear
create table if not exists public.content_seeds (
  key text primary key,
  created_at timestamptz not null default now()
);
alter table public.content_seeds enable row level security;
grant all privileges on public.content_seeds to service_role;

insert into public.content_seeds (key)
select 'gallery' where exists (select 1 from public.gallery_items)
on conflict (key) do nothing;

insert into public.content_seeds (key)
select 'updates' where exists (select 1 from public.field_updates)
on conflict (key) do nothing;
