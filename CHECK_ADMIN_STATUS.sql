-- Check Admin Status for ayisha@hoomans.dev
-- This script verifies admin permissions and shows current status

-- Check if user exists and their role
SELECT 
    'User Check' as check_type,
    au.email,
    p.display_name,
    p.role,
    p.created_at,
    p.updated_at
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.id
WHERE au.email = 'ayisha@hoomans.dev';

-- Check all admin users
SELECT 
    'All Admins' as check_type,
    p.id,
    p.display_name,
    p.role,
    p.created_at
FROM public.profiles p
WHERE p.role = 'admin'
ORDER BY p.created_at DESC;

-- Check if pending_invites table exists and has proper policies
SELECT 
    'Table Check' as check_type,
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_name = 'pending_invites';

-- Check RLS policies for pending_invites
SELECT 
    'Policy Check' as check_type,
    schemaname,
    tablename,
    policyname,
    permissive,
    cmd
FROM pg_policies 
WHERE tablename = 'pending_invites'
ORDER BY policyname;
