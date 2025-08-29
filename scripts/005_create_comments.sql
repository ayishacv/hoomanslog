-- Create comments table
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references public.updates(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.comments enable row level security;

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
