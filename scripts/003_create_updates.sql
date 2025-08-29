-- Create updates table
create table if not exists public.updates (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  created_by uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.updates enable row level security;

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
