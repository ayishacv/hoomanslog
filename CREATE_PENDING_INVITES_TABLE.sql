-- Create pending_invites table for team member invitations
-- This table stores invitations sent by admins to potential team members

create table if not exists public.pending_invites (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  role text not null check (role in ('admin', 'member')),
  invited_by uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'expired')),
  expires_at timestamp with time zone default (now() + interval '7 days'),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.pending_invites enable row level security;

-- RLS policies for pending_invites
-- Only admins can view all invitations
create policy "pending_invites_select_admin"
  on public.pending_invites for select
  using (
    exists (
      select 1 from public.profiles 
      where id = auth.uid() and role = 'admin'
    )
  );

-- Only admins can create invitations
create policy "pending_invites_insert_admin"
  on public.pending_invites for insert
  with check (
    exists (
      select 1 from public.profiles 
      where id = auth.uid() and role = 'admin'
    )
  );

-- Only admins can update invitations
create policy "pending_invites_update_admin"
  on public.pending_invites for update
  using (
    exists (
      select 1 from public.profiles 
      where id = auth.uid() and role = 'admin'
    )
  );

-- Only admins can delete invitations
create policy "pending_invites_delete_admin"
  on public.pending_invites for delete
  using (
    exists (
      select 1 from public.profiles 
      where id = auth.uid() and role = 'admin'
    )
  );

-- Create index for better performance
create index if not exists pending_invites_email_idx on public.pending_invites(email);
create index if not exists pending_invites_status_idx on public.pending_invites(status);
create index if not exists pending_invites_expires_at_idx on public.pending_invites(expires_at);

-- Add trigger to update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_pending_invites_updated_at
  before update on public.pending_invites
  for each row
  execute function update_updated_at_column();

-- Success message
SELECT 'Pending invites table created successfully with proper RLS policies!' as status;
