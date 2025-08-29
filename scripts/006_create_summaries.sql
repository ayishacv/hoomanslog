-- Create weekly summaries table
create table if not exists public.weekly_summaries (
  id uuid primary key default gen_random_uuid(),
  week_start date not null,
  week_end date not null,
  summary_text text not null,
  created_at timestamp with time zone default now(),
  unique(week_start, week_end)
);

-- Enable RLS
alter table public.weekly_summaries enable row level security;

-- RLS policies for summaries - all authenticated users can view, no manual inserts (AI generated)
create policy "summaries_select_all"
  on public.weekly_summaries for select
  using (auth.uid() is not null);
