-- Create reactions table
create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  emoji text not null,
  update_id uuid not null references public.updates(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamp with time zone default now(),
  unique(update_id, created_by, emoji)
);

-- Enable RLS
alter table public.reactions enable row level security;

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
