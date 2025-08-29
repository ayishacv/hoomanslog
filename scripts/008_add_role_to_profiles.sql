-- Add role column to profiles table
alter table public.profiles 
add column if not exists role text default 'member' check (role in ('admin', 'member'));

-- Update RLS policies to allow admins to read all profiles
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_policy"
  on public.profiles for select
  using (
    auth.uid() = id OR 
    exists (
      select 1 from public.profiles 
      where id = auth.uid() and role = 'admin'
    )
  );

-- Allow admins to update any profile
create policy "profiles_admin_update"
  on public.profiles for update
  using (
    exists (
      select 1 from public.profiles 
      where id = auth.uid() and role = 'admin'
    )
  );

-- Set the first user as admin (you can change this later)
update public.profiles 
set role = 'admin' 
where id = (
  select id from public.profiles 
  order by created_at 
  limit 1
);
