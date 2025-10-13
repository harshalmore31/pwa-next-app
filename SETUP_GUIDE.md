# SkyNet Wifi Services - Complete Setup Guide

## 🚨 IMPORTANT: Follow these steps EXACTLY in order

This guide will help you set up the database correctly and fix the "Error fetching user profile" issue.

---

## Step 1: Verify Your Supabase Project

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Make sure you're logged in
3. You should see your project - click on it
4. Take note of your Project URL (you'll need it for `.env.local`)

---

## Step 2: Set Up Authentication

### Enable Email Authentication:

1. In your Supabase Dashboard, click on **Authentication** in the left sidebar
2. Click on **Providers**
3. Find **Email** and make sure it's **ENABLED** (toggle should be green)
4. Click on **Email** to configure:
   - ✅ Enable Email provider
   - ✅ Enable Email confirmations (you can disable this for development/testing)
5. Click **Save**

### Configure Authentication Settings:

1. Still in **Authentication**, click on **URL Configuration**
2. Set **Site URL** to: `http://localhost:3000` (for development)
3. Add to **Redirect URLs**:
   - `http://localhost:3000`
   - `http://localhost:3000/reset-password`
4. Click **Save**

---

## Step 3: Run the Database Schema

This is the MOST IMPORTANT STEP. The error you're seeing means the database tables don't exist yet.

### Copy the SQL Script:

1. Open the file `database/schema_v2_auth.sql` in your project
2. **Copy the ENTIRE contents** (all 295 lines)

### Execute in Supabase:

1. In your Supabase Dashboard, click on **SQL Editor** in the left sidebar
2. Click **New Query** (top right, or the "+" button)
3. **Paste the ENTIRE contents** of `schema_v2_auth.sql`
4. Click **Run** (or press Cmd/Ctrl + Enter)

### Verify Success:

You should see messages like:
```
Success. No rows returned
CREATE TABLE
CREATE INDEX
CREATE TRIGGER
... (many success messages)
```

If you see any **ERROR** messages:
- Read the error carefully
- If it says "already exists", that's usually OK (it means you've already created it)
- If it says "permission denied", make sure you're the project owner

### Verify Tables Were Created:

1. Click on **Table Editor** in the left sidebar
2. You should now see two tables:
   - **user_profiles** (with columns: id, email, full_name, role, created_at, updated_at)
   - **service_records** (with columns: id, employee_id, customer_name, customer_phone, service_type, date, cost_paid, notes, status, created_at, updated_at)

**If you DON'T see these tables**, the SQL script didn't run correctly. Try again.

---

## Step 4: Get Your Supabase Credentials

1. In your Supabase Dashboard, click on **Project Settings** (gear icon in sidebar)
2. Click on **API** in the left menu
3. You'll see two important values:

### Project URL:
```
https://xxxxxxxxxxxxx.supabase.co
```
Copy this entire URL.

### anon (public) key:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFz...
```
Copy this entire long string (it should start with `eyJ`).

---

## Step 5: Configure Environment Variables

1. In your project folder, check if `.env.local` file exists
   - If it doesn't exist, copy `.env.local.example` to `.env.local`

2. Open `.env.local` in your editor

3. Add your credentials (replace with YOUR actual values):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**IMPORTANT:**
- NO quotes around the values
- NO spaces around the `=`
- Make sure you copied the COMPLETE anon key (it's very long)

4. **Save the file**

---

## Step 6: Restart Your Development Server

**This is critical!** Environment variables are only loaded when the server starts.

1. Stop your current dev server (Ctrl+C or Cmd+C in terminal)
2. Start it again:
   ```bash
   npm run dev
   ```
3. Wait for it to say "Ready" or "compiled successfully"

---

## Step 7: Test the Application

### First Time Setup:

1. Open your browser to [http://localhost:3000](http://localhost:3000)
2. You should see the login screen with "SkyNet Wifi Services, Bhusawal"
3. Click **"Create Account"**

### Sign Up:

Fill in the form:
- **Full Name**: Your Name
- **Email**: your.email@example.com
- **Password**: At least 6 characters
- **Confirm Password**: Same password

Click **"Create Account"**

### What Happens:

1. Supabase creates a user in `auth.users`
2. The trigger automatically creates a profile in `user_profiles` with role='employee'
3. You're logged in as an employee
4. You should see the Employee Dashboard with two tabs:
   - ➕ Add Record
   - 📋 My Records

### If You Still See Errors:

Check your browser console (F12 > Console tab). You should now see helpful error messages that tell you exactly what's wrong.

Common error codes:
- **42P01**: Table doesn't exist - Go back to Step 3
- **PGRST116**: Profile not found - Sign out and sign up again
- **Invalid credentials**: Check your .env.local file (Step 5)

---

## Step 8: Create Your First Admin Account

By default, all new users are employees. To make yourself an admin:

### Option A: Using Supabase Dashboard

1. Go to **Table Editor** in Supabase Dashboard
2. Click on **user_profiles** table
3. Find your user (look for your email)
4. Click the row to edit
5. Change `role` from `'employee'` to `'admin'`
6. Click **Save**

### Option B: Using SQL Editor

1. Go to **SQL Editor**
2. Run this query (replace with your email):
   ```sql
   UPDATE user_profiles
   SET role = 'admin'
   WHERE email = 'your.email@example.com';
   ```
3. Click **Run**

### Test Admin Access:

1. Sign out of the application
2. Sign back in with the same email/password
3. You should now see the **Admin Panel** with:
   - 6 statistics cards (including Total Revenue)
   - Filter section
   - Records table with Edit/Delete buttons

---

## Step 9: Add Test Data (Optional)

To see how the app works with data:

1. As an **Employee**: Use the "Add Record" tab to create some service records
   - Add different service types
   - Add some with cost_paid, some without
   - Mix of Completed and Pending status

2. Create multiple test employee accounts (to test admin filtering)

3. As an **Admin**:
   - View all records from all employees
   - Test the filters (by employee, service type, status)
   - See revenue statistics update
   - Try deleting a record

---

## Troubleshooting Common Issues

### Issue 1: "Error fetching user profile"

**Cause**: Database tables don't exist

**Fix**:
1. Go back to Step 3
2. Make absolutely sure you ran the ENTIRE schema_v2_auth.sql script
3. Verify tables exist in Table Editor

---

### Issue 2: "Invalid login credentials"

**Cause**: Wrong email or password, or user doesn't exist

**Fix**:
1. Make sure you created an account first (Sign Up)
2. Check you're using the correct email/password
3. If you forgot password, use "Forgot Password?" link

---

### Issue 3: "Missing Supabase environment variables"

**Cause**: .env.local file missing or incorrect

**Fix**:
1. Make sure .env.local file exists in project root
2. Check both variables are set correctly
3. Restart dev server after changing .env.local

---

### Issue 4: Nothing happens when clicking "Create Account"

**Cause**: Email authentication not enabled

**Fix**:
1. Go back to Step 2
2. Make sure Email provider is enabled
3. Check browser console for actual error message

---

### Issue 5: "User already registered"

This is actually good! It means:
- The database is working
- Authentication is working
- You already have an account

**Fix**: Just click "Sign in" and use your existing credentials

---

### Issue 6: Admin features not showing

**Cause**: Your user role is still 'employee'

**Fix**:
1. Go back to Step 8
2. Change your role to 'admin' in Supabase
3. Sign out and sign back in

---

## Verification Checklist

Before asking for help, verify ALL of these:

- [ ] Supabase project exists and is active
- [ ] Email authentication is enabled (Step 2)
- [ ] Ran schema_v2_auth.sql successfully (Step 3)
- [ ] Can see user_profiles and service_records tables in Table Editor
- [ ] .env.local file exists with both variables (Step 5)
- [ ] Copied complete Project URL and anon key (very long string)
- [ ] Restarted dev server after creating .env.local (Step 6)
- [ ] Can access http://localhost:3000 in browser
- [ ] No error messages in browser console (F12)
- [ ] Successfully created a user account (Step 7)
- [ ] Can see user in Supabase > Table Editor > user_profiles

---

## Still Having Issues?

If you've followed ALL steps and still have issues:

1. **Check browser console** (F12 > Console tab)
   - The improved error messages will tell you exactly what's wrong
   - Look for messages starting with ❌ or 🚨

2. **Check Supabase logs**
   - Go to Supabase Dashboard > Logs
   - Look for recent errors

3. **Verify your setup**
   - Run: `cat .env.local` (should show your variables)
   - Check: Does your Supabase URL start with `https://`?
   - Check: Does your anon key start with `eyJ`?

4. **Common mistakes**:
   - Not running the COMPLETE SQL script
   - Not restarting dev server after changing .env.local
   - Typo in .env.local variable names (must be EXACTLY as shown)
   - Missing NEXT_PUBLIC_ prefix
   - Quotes around values in .env.local (don't use quotes)

---

## Success! What's Next?

Once everything is working:

1. **Customize for your business**:
   - Update service types if needed
   - Adjust cost tracking
   - Modify form fields

2. **Deploy to production**:
   - Follow deployment guide in README.md
   - Update Supabase redirect URLs
   - Configure custom email templates

3. **Invite your team**:
   - They can sign up directly
   - You assign admin role in Supabase as needed

4. **Start tracking services**:
   - Employees add their service records
   - Admins monitor performance and revenue
   - Filter and analyze data

---

## Need Help?

1. Read the detailed README.md
2. Check plan.md for architecture details
3. Review this setup guide again
4. Check browser console for specific error messages
5. Check Supabase dashboard for database/auth status

---

**Made with ❤️ for SkyNet Wifi Services, Bhusawal**
