-- Safe update for pending_invites table policies
-- This script drops existing policies and recreates them to avoid conflicts

-- Drop existing policies if they exist
drop policy if exists "pending_invites_select_admin" on public.pending_invites;
drop policy if exists "pending_invites_insert_admin" on public.pending_invites;
drop policy if exists "pending_invites_update_admin" on public.pending_invites;
drop policy if exists "pending_invites_delete_admin" on public.pending_invites;

-- Recreate RLS policies for pending_invites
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

-- Success message
SELECT 'Pending invites policies updated successfully!' as status;
