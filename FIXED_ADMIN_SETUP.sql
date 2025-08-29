-- Fixed Admin Setup for ayisha@hoomans.dev
-- This script ensures the user has proper admin permissions

-- Step 1: Check if user exists in auth.users
DO $$
DECLARE
    user_id uuid;
    profile_exists boolean;
BEGIN
    -- Get the user ID from auth.users
    SELECT id INTO user_id 
    FROM auth.users 
    WHERE email = 'ayisha@hoomans.dev';
    
    IF user_id IS NOT NULL THEN
        RAISE NOTICE 'Found user ayisha@hoomans.dev with ID: %', user_id;
        
        -- Check if profile exists
        SELECT EXISTS(SELECT 1 FROM public.profiles WHERE id = user_id) INTO profile_exists;
        
        IF profile_exists THEN
            -- Update existing profile to admin
            UPDATE public.profiles 
            SET role = 'admin', 
                display_name = 'Ayisha Admin',
                updated_at = now()
            WHERE id = user_id;
            RAISE NOTICE 'Updated existing profile to admin role';
        ELSE
            -- Create new profile with admin role
            INSERT INTO public.profiles (id, display_name, role, first_login, created_at, updated_at)
            VALUES (user_id, 'Ayisha Admin', 'admin', false, now(), now());
            RAISE NOTICE 'Created new profile with admin role';
        END IF;
        
    ELSE
        RAISE NOTICE 'User ayisha@hoomans.dev not found in auth.users. Please sign in first.';
    END IF;
END $$;

-- Step 2: Verify admin role and permissions
SELECT 
    'Profile Check' as check_type,
    p.id,
    p.display_name,
    p.role,
    p.created_at,
    p.updated_at
FROM public.profiles p
WHERE p.display_name = 'Ayisha Admin' OR p.role = 'admin';

-- Step 3: Check RLS policies for admin access
SELECT 
    'RLS Policy Check' as check_type,
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename IN ('projects', 'pending_invites', 'profiles')
ORDER BY tablename, policyname;

-- Step 4: Show all admin users
SELECT 
    'All Admins' as check_type,
    p.id,
    p.display_name,
    p.role,
    p.created_at,
    p.updated_at
FROM public.profiles p
WHERE p.role = 'admin'
ORDER BY p.created_at DESC;

-- Step 5: Verify pending_invites table exists
SELECT 
    'Table Check' as check_type,
    table_name,
    table_type
FROM information_schema.tables 
WHERE table_name = 'pending_invites';

-- Step 6: Check if user can access admin tables (simple check)
SELECT 
    'Access Check' as check_type,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE id = (SELECT id FROM auth.users WHERE email = 'ayisha@hoomans.dev')
            AND role = 'admin'
        ) THEN 'User has admin role'
        ELSE 'User does not have admin role'
    END as status;
