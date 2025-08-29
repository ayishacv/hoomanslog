-- Complete Admin Setup for ayishabcv@gmail.com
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
    WHERE email = 'ayishabcv@gmail.com';
    
    IF user_id IS NOT NULL THEN
        RAISE NOTICE 'Found user ayishabcv@gmail.com with ID: %', user_id;
        
        -- Check if profile exists
        SELECT EXISTS(SELECT 1 FROM public.profiles WHERE id = user_id) INTO profile_exists;
        
        IF profile_exists THEN
            -- Update existing profile to admin
            UPDATE public.profiles 
            SET role = 'admin', 
                display_name = 'Ayish Admin',
                updated_at = now()
            WHERE id = user_id;
            RAISE NOTICE 'Updated existing profile to admin role';
        ELSE
            -- Create new profile with admin role
            INSERT INTO public.profiles (id, display_name, role, first_login, created_at, updated_at)
            VALUES (user_id, 'Ayish Admin', 'admin', false, now(), now());
            RAISE NOTICE 'Created new profile with admin role';
        END IF;
        
    ELSE
        RAISE NOTICE 'User ayishabcv@gmail.com not found in auth.users. Please sign in first.';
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
WHERE p.display_name = 'Ayish Admin' OR p.role = 'admin';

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

-- Step 5: Test admin permissions by checking if user can access admin tables
DO $$
DECLARE
    user_id uuid;
    can_access boolean;
BEGIN
    -- Get the user ID
    SELECT id INTO user_id 
    FROM auth.users 
    WHERE email = 'ayishabcv@gmail.com';
    
    IF user_id IS NOT NULL THEN
        -- Test if user can access pending_invites (admin-only table)
        BEGIN
            SET LOCAL ROLE authenticated;
            SET LOCAL "request.jwt.claim.sub" TO user_id::text;
            
            -- This should work for admin users
            PERFORM 1 FROM public.pending_invites LIMIT 1;
            can_access := true;
            
            RAISE NOTICE 'Admin permissions verified - user can access admin tables';
        EXCEPTION
            WHEN OTHERS THEN
                can_access := false;
                RAISE NOTICE 'Admin permissions issue: %', SQLERRM;
        END;
    END IF;
END $$;
