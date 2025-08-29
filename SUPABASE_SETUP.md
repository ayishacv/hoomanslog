# Supabase Setup Guide

## Current Configuration
This project is currently configured to use environment variables for Supabase connection. The Supabase client is set up in:
- `lib/supabase/client.ts` - Browser client
- `lib/supabase/server.ts` - Server client  
- `lib/supabase/middleware.ts` - Auth middleware

## Steps to Connect Your Own Supabase Instance

### 1. Create Environment File
Create a `.env.local` file in the root directory with your Supabase credentials:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://fyenbevdpvysqphrobcv.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ5ZW5iZXZkcHZ5c3FwaHJvYmN2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY0MDY5MzksImV4cCI6MjA3MTk4MjkzOX0.keN5GeCil7QzE_-uz3CCaM91lAPkleZo1IvFigBNdqE
```

### 2. Set Up Database Schema
Run the SQL migration scripts in the `scripts/` folder in your Supabase SQL editor **IN THIS ORDER**:

1. `001_create_profiles.sql` - User profiles table
2. `002_create_projects.sql` - Projects table  
3. `003_create_updates.sql` - Updates table (uses `created_by` column)
4. `004_create_reactions.sql` - Reactions table (uses `created_by` column)
5. `005_create_comments.sql` - Comments table (uses `created_by` column)
6. `006_create_summaries.sql` - Summaries table
7. `007_create_profile_trigger.sql` - Profile triggers
8. `008_add_role_to_profiles.sql` - Role management
9. `009_fix_foreign_keys.sql` - Foreign key constraints

### 3. Configure Authentication
In your Supabase dashboard:
1. Go to Authentication → Settings
2. Configure your site URL (e.g., `http://localhost:3000` for development)
3. Set up any additional auth providers you want (Google, GitHub, etc.)

### 4. Test the Connection
1. Start your development server: `npm run dev` or `pnpm dev`
2. Try to sign up/sign in
3. Check the browser console and terminal for any connection errors

## Database Schema Notes

**Important**: The codebase has been updated to use consistent column naming:
- All user references use `created_by` instead of `author_id` or `user_id`
- Foreign key constraints reference `auth.users(id)` directly
- Row Level Security (RLS) is enabled on all tables

## Environment Variables Explained

- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL (public)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Public anon key for client-side operations

## Troubleshooting

- **Connection errors**: Verify your URL and keys are correct
- **Auth issues**: Check your Supabase auth settings and site URL configuration
- **Database errors**: Ensure all migration scripts have been run successfully in order
- **CORS issues**: Verify your site URL is configured in Supabase auth settings

## Security Notes

- Never commit `.env.local` to version control
- The anon key is safe to expose (it's public)
- Row Level Security (RLS) is enabled on all tables for data protection
- All foreign keys properly reference `auth.users(id)` for security
