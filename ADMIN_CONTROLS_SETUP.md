# Admin Controls & Team Management Setup

## Overview
This guide explains how to set up the new admin-only controls for your team collaboration app. The system now includes:

✅ **Admin-only project creation**  
✅ **Team member invitations**  
✅ **First-time password change enforcement**  
✅ **Role-based access control**  

## Database Setup Required

### 1. Create Pending Invites Table
Run this SQL script in your Supabase SQL Editor:

```sql
-- File: CREATE_PENDING_INVITES_TABLE.sql
-- This creates the table for storing team member invitations
```

### 2. Update Profiles Table
Run this SQL script to add first login tracking:

```sql
-- File: UPDATE_PROFILES_FOR_FIRST_LOGIN.sql
-- This adds first_login field and updates the profile trigger
```

## How the New System Works

### 🔐 **Admin-Only Access**
- **Project Creation**: Only admins can create new projects
- **Team Invitations**: Only admins can invite new team members
- **User Management**: Admins can view and manage all team members

### 👥 **Team Member Invitations**
1. **Admin creates invitation** in `/admin/invite` page
2. **Invitation stored** in `pending_invites` table
3. **Email sent** to potential team member (in production)
4. **Team member accepts** invitation and creates account
5. **First login** requires password change

### 🔑 **First-Time Password Change**
- **New users** must change password on first login
- **Security enforced** through modal overlay
- **Cannot proceed** until password is changed
- **Admin-created accounts** start with temporary passwords

## User Roles & Permissions

### **Admin Users**
- ✅ Create and manage projects
- ✅ Invite team members
- ✅ View all team data
- ✅ Manage user roles
- ✅ Access admin dashboard

### **Team Members**
- ✅ View projects (created by admins)
- ✅ Post updates and comments
- ✅ React to updates
- ✅ View team activity
- ❌ Cannot create projects
- ❌ Cannot invite users

## Setup Steps

### Step 1: Database Tables
1. Run `CREATE_PENDING_INVITES_TABLE.sql` in Supabase SQL Editor
2. Run `UPDATE_PROFILES_FOR_FIRST_LOGIN.sql` in Supabase SQL Editor

### Step 2: Test Admin Features
1. **Login as admin** (first user is automatically admin)
2. **Go to `/admin/invite`** to invite team members
3. **Try creating a project** (should work for admins)
4. **Check project creation** is blocked for non-admins

### Step 3: Test Team Member Flow
1. **Create invitation** for a new team member
2. **Simulate team member signup** (use different email)
3. **Verify password change** is required on first login
4. **Confirm project creation** is blocked for members

## File Changes Made

### **New Files Created:**
- `components/force-password-change.tsx` - Password change modal
- `CREATE_PENDING_INVITES_TABLE.sql` - Database setup
- `UPDATE_PROFILES_FOR_FIRST_LOGIN.sql` - Profile updates

### **Files Modified:**
- `app/admin/invite/page.tsx` - Enhanced invitation system
- `app/projects/page.tsx` - Admin-only project creation

## Production Considerations

### **Email Integration**
The current system creates invitations in the database. For production:
1. **Integrate email service** (SendGrid, AWS SES, etc.)
2. **Send invitation emails** with secure links
3. **Handle invitation acceptance** through email links
4. **Expire invitations** after 7 days

### **Security Features**
- **Row Level Security (RLS)** enabled on all tables
- **Admin-only policies** for sensitive operations
- **Password requirements** enforced (8+ characters)
- **Session management** through Supabase Auth

## Troubleshooting

### **Common Issues:**
- **"Only admins can invite"**: Check user role in profiles table
- **Project creation blocked**: Verify user has admin role
- **Password change not showing**: Check first_login field in profiles
- **Invitations not working**: Ensure pending_invites table exists

### **Role Verification:**
```sql
-- Check user roles
SELECT id, display_name, role, first_login 
FROM profiles 
ORDER BY created_at;
```

## Next Steps

1. **Run the database scripts** in Supabase
2. **Test admin features** with your account
3. **Invite team members** through the admin panel
4. **Verify permissions** work correctly
5. **Set up email integration** for production use

Your team collaboration app now has enterprise-grade access controls! 🎉
