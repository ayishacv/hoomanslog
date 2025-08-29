-- Safe Database Setup for Supabase
-- This script checks for existing tables and constraints before creating them
-- Copy and paste this entire script into your Supabase SQL Editor

-- 1. Create profiles table (if it doesn't exist)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_url text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS (safe to run multiple times)
alter table public.profiles enable row level security;

-- Drop existing policies if they exist, then recreate
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_delete_own" on public.profiles;

-- RLS policies for profiles
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

create policy "profiles_delete_own"
  on public.profiles for delete
  using (auth.uid() = id);

-- 2. Create projects table (if it doesn't exist)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  color text default '#3b82f6',
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS (safe to run multiple times)
alter table public.projects enable row level security;

-- Drop existing policies if they exist, then recreate
drop policy if exists "projects_select_all" on public.projects;
drop policy if exists "projects_insert_own" on public.projects;
drop policy if exists "projects_update_own" on public.projects;
drop policy if exists "projects_delete_own" on public.projects;

-- RLS policies for projects - all authenticated users can view, only creator can modify
create policy "projects_select_all"
  on public.projects for select
  using (auth.uid() is not null);

create policy "projects_insert_own"
  on public.projects for insert
  with check (auth.uid() = created_by);

create policy "projects_update_own"
  on public.projects for update
  using (auth.uid() = created_by);

create policy "projects_delete_own"
  on public.projects for delete
  using (auth.uid() = created_by);

-- 3. Create updates table (if it doesn't exist)
create table if not exists public.updates (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  created_by uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS (safe to run multiple times)
alter table public.updates enable row level security;

-- Drop existing policies if they exist, then recreate
drop policy if exists "updates_select_all" on public.updates;
drop policy if exists "updates_insert_own" on public.updates;
drop policy if exists "updates_update_own" on public.updates;
drop policy if exists "updates_delete_own" on public.updates;

-- RLS policies for updates - all authenticated users can view, only author can modify
create policy "updates_select_all"
  on public.updates for select
  using (auth.uid() is not null);

create policy "updates_insert_own"
  on public.updates for insert
  with check (auth.uid() = created_by);

create policy "updates_update_own"
  on public.updates for update
  using (auth.uid() = created_by);

create policy "updates_delete_own"
  on public.updates for delete
  using (auth.uid() = created_by);

-- 4. Create reactions table (if it doesn't exist)
create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  emoji text not null,
  update_id uuid not null references public.updates(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamp with time zone default now(),
  unique(update_id, created_by, emoji)
);

-- Enable RLS (safe to run multiple times)
alter table public.reactions enable row level security;

-- Drop existing policies if they exist, then recreate
drop policy if exists "reactions_select_all" on public.reactions;
drop policy if exists "reactions_insert_own" on public.reactions;
drop policy if exists "reactions_delete_own" on public.reactions;

-- RLS policies for reactions
create policy "reactions_select_all"
  on public.reactions for select
  using (auth.uid() is not null);

create policy "reactions_insert_own"
  on public.reactions for insert
  with check (auth.uid() = created_by);

create policy "reactions_delete_own"
  on public.reactions for delete
  using (auth.uid() = created_by);

-- 5. Create comments table (if it doesn't exist)
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references public.updates(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS (safe to run multiple times)
alter table public.comments enable row level security;

-- Drop existing policies if they exist, then recreate
drop policy if exists "comments_select_all" on public.comments;
drop policy if exists "comments_insert_own" on public.comments;
drop policy if exists "comments_update_own" on public.comments;
drop policy if exists "comments_delete_own" on public.comments;

-- RLS policies for comments - all authenticated users can view, only author can modify
create policy "comments_select_all"
  on public.comments for select
  using (auth.uid() is not null);

create policy "comments_insert_own"
  on public.comments for insert
  with check (auth.uid() = created_by);

create policy "comments_update_own"
  on public.comments for update
  using (auth.uid() = created_by);

create policy "comments_delete_own"
  on public.comments for delete
  using (auth.uid() = created_by);

-- 6. Create weekly summaries table (if it doesn't exist)
create table if not exists public.weekly_summaries (
  id uuid primary key default gen_random_uuid(),
  week_start date not null,
  week_end date not null,
  summary_text text not null,
  created_at timestamp with time zone default now(),
  unique(week_start, week_end)
);

-- Enable RLS (safe to run multiple times)
alter table public.weekly_summaries enable row level security;

-- Drop existing policies if they exist, then recreate
drop policy if exists "summaries_select_all" on public.weekly_summaries;

-- RLS policies for summaries - all authenticated users can view, no manual inserts (AI generated)
create policy "summaries_select_all"
  on public.weekly_summaries for select
  using (auth.uid() is not null);

-- 7. Auto-create profile when user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 8. Add role column to profiles table (if it doesn't exist)
alter table public.profiles 
add column if not exists role text default 'member' check (role in ('admin', 'member'));

-- Update RLS policies to allow admins to read all profiles
drop policy if exists "profiles_select_policy" on public.profiles;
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
drop policy if exists "profiles_admin_update" on public.profiles;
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

-- 9. Add proper foreign key constraints (only if they don't exist)
DO $$
BEGIN
    -- Updates table constraints
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'updates_created_by_fkey') THEN
        ALTER TABLE updates ADD CONSTRAINT updates_created_by_fkey 
        FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'updates_project_id_fkey') THEN
        ALTER TABLE updates ADD CONSTRAINT updates_project_id_fkey 
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;
    END IF;
    
    -- Comments table constraints
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'comments_created_by_fkey') THEN
        ALTER TABLE comments ADD CONSTRAINT comments_created_by_fkey 
        FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'comments_update_id_fkey') THEN
        ALTER TABLE comments ADD CONSTRAINT comments_update_id_fkey 
        FOREIGN KEY (update_id) REFERENCES updates(id) ON DELETE CASCADE;
    END IF;
    
    -- Reactions table constraints
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'reactions_created_by_fkey') THEN
        ALTER TABLE reactions ADD CONSTRAINT reactions_created_by_fkey 
        FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'reactions_update_id_fkey') THEN
        ALTER TABLE reactions ADD CONSTRAINT reactions_update_id_fkey 
        FOREIGN KEY (update_id) REFERENCES updates(id) ON DELETE CASCADE;
    END IF;
    
    -- Projects table constraints
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'projects_created_by_fkey') THEN
        ALTER TABLE projects ADD CONSTRAINT projects_created_by_fkey 
        FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Success message
SELECT 'Database setup completed successfully! All tables, policies, and constraints have been created or updated.' as status;
