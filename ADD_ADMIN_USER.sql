-- Add ayishabcv@gmail.com as admin user
-- This script will update the user's role to admin if they exist

-- First, let's check if the user exists in auth.users
DO $$
DECLARE
    user_id uuid;
BEGIN
    -- Get the user ID from auth.users
    SELECT id INTO user_id 
    FROM auth.users 
    WHERE email = 'ayishabcv@gmail.com';
    
    IF user_id IS NOT NULL THEN
        -- User exists, update their profile to admin role
        INSERT INTO public.profiles (id, display_name, role, first_login, created_at, updated_at)
        VALUES (user_id, 'Ayish Admin', 'admin', false, now(), now())
        ON CONFLICT (id) DO UPDATE SET
            role = 'admin',
            display_name = 'Ayish Admin',
            updated_at = now();
            
        RAISE NOTICE 'User ayishabcv@gmail.com has been set as admin with ID: %', user_id;
    ELSE
        RAISE NOTICE 'User ayishabcv@gmail.com not found in auth.users. Please sign in first.';
    END IF;
END $$;

-- Verify the admin role was set correctly
SELECT 
    p.id,
    p.display_name,
    p.role,
    p.created_at,
    p.updated_at
FROM public.profiles p
WHERE p.email = 'ayishabcv@gmail.com' OR p.display_name = 'Ayish Admin';

-- Show all admin users
SELECT 
    p.id,
    p.display_name,
    p.role,
    p.created_at,
    p.updated_at
FROM public.profiles p
WHERE p.role = 'admin'
ORDER BY p.created_at DESC;
