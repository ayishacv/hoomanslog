-- Create projects table
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  color text default '#3b82f6',
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.projects enable row level security;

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
