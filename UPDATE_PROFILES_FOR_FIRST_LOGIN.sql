-- Update profiles table to add first_login field and update the trigger
-- This enables the force password change functionality

-- Add first_login column to profiles table
alter table public.profiles 
add column if not exists first_login boolean default true;

-- Update the profile creation trigger to set first_login to true
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, first_login)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    true
  )
  on conflict (id) do update set
    first_login = true,
    updated_at = now();

  return new;
end;
$$;

-- Update existing profiles to have first_login = false (they've already logged in)
update public.profiles 
set first_login = false 
where first_login is null;

-- Success message
SELECT 'Profiles table updated successfully! First login tracking is now enabled.' as status;
