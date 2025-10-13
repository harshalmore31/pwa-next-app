# Supabase Configuration Guide

## Critical Configuration Steps

After running the database schema, you MUST configure these settings in Supabase for authentication to work properly.

---

## 1. Configure Redirect URLs

**Why**: Supabase needs to know which URLs are allowed for auth callbacks and redirects.

### Steps:

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Click **Authentication** in the left sidebar
4. Click **URL Configuration**

### Add These URLs:

**For Development (localhost):**

**Site URL:**
```
http://localhost:3000
```

**Redirect URLs:** (Add each one separately)
```
http://localhost:3000
http://localhost:3000/reset-password
http://localhost:3000/**
```

**For Production (replace with your domain):**

**Site URL:**
```
https://your-domain.com
```

**Redirect URLs:**
```
https://your-domain.com
https://your-domain.com/reset-password
https://your-domain.com/**
```

### Click **Save**

---

## 2. Disable Email Confirmation (for Development)

**Why**: During development, you don't want to wait for email confirmations.

### Steps:

1. In Supabase Dashboard, go to **Authentication** → **Providers**
2. Click on **Email**
3. Scroll down to **Email Confirm**
4. **Turn OFF** "Enable email confirmations"
5. Click **Save**

**⚠️ Important**: Re-enable this for production!

---

## 3. Configure Email Templates (Optional but Recommended)

### For Password Reset Emails:

1. Go to **Authentication** → **Email Templates**
2. Click on **Reset Password**
3. Customize the email template if desired
4. Make sure the reset link works

### Default Template Uses:
```
{{ .SiteURL }}/reset-password?token={{ .Token }}
```

This should match your application's reset password page.

---

## 4. Verify Authentication Provider is Enabled

1. Go to **Authentication** → **Providers**
2. Make sure **Email** provider shows as **Enabled** (green toggle)
3. If not, click on it and enable it

---

## 5. Check Row Level Security (RLS) Policies

After running the schema, verify:

1. Go to **Table Editor**
2. Click on **user_profiles** table
3. Click the shield icon (RLS) - should show "Enabled"
4. Click "View Policies" - should see 3 policies
5. Repeat for **service_records** table - should see 6 policies

---

## 6. Test the Trigger

The trigger creates user profiles automatically. Test it:

1. Go to **SQL Editor**
2. Run this query:
```sql
SELECT * FROM auth.users;
```
3. Note a user ID (if any exist)
4. Run:
```sql
SELECT * FROM user_profiles WHERE id = 'USER_ID_HERE';
```
5. You should see a matching profile

If no users exist yet, the trigger will be tested when someone signs up.

---

## 7. Verify Database Connection

1. Go to **Project Settings** → **API**
2. Verify these values match your `.env.local`:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## Common Issues After Configuration

### Issue: "Invalid Redirect URL"

**Cause**: Your URL isn't in the allowed list

**Fix**:
1. Go back to Authentication → URL Configuration
2. Add the EXACT URL you're trying to redirect to
3. Include `/**` wildcard for catch-all
4. Click Save

---

### Issue: "Email link is invalid or has expired"

**Cause**: Email confirmation link expired or wrong Site URL

**Fix**:
1. Check Site URL matches your app's URL exactly
2. For development, should be `http://localhost:3000` (no trailing slash)
3. Regenerate the reset link by requesting again

---

### Issue: Still seeing "Error fetching user profile"

**Possible Causes**:

1. **Schema not run**: Go to SQL Editor, run entire `schema_v2_auth.sql`
2. **Trigger not working**: Check trigger exists:
```sql
SELECT * FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';
```
3. **Profile not created**: Manually insert:
```sql
INSERT INTO user_profiles (id, email, full_name, role)
VALUES ('USER_ID', 'email@example.com', 'Full Name', 'employee');
```

---

### Issue: "Failed to fetch" or Network errors

**Cause**: Wrong Supabase URL or key in `.env.local`

**Fix**:
1. Double-check Project URL from Supabase Dashboard
2. Must start with `https://`
3. Copy the ENTIRE anon key (very long string starting with `eyJ`)
4. No quotes in `.env.local` file
5. Restart dev server after changing

---

## Testing Checklist

After configuration, test these flows:

- [ ] **Sign Up**:
  1. Create new account
  2. Check browser console for "✅ User signed up"
  3. Check you're logged in and see dashboard
  4. Verify profile created: SQL Editor → `SELECT * FROM user_profiles;`

- [ ] **Sign In**:
  1. Sign out
  2. Sign in with same credentials
  3. Check console for "✅ User signed in"
  4. Verify dashboard loads

- [ ] **Password Reset**:
  1. Click "Forgot Password?"
  2. Enter email
  3. Check email for reset link (or check spam)
  4. Click link - should go to `/reset-password`
  5. Set new password
  6. Should redirect to home and be logged in

- [ ] **Data Persistence**:
  1. Add a service record
  2. Refresh page
  3. Record should still be there
  4. Check in Supabase: Table Editor → service_records

- [ ] **Admin Features** (after promoting to admin):
  1. Change role to admin in Supabase
  2. Sign out and back in
  3. Should see admin dashboard
  4. Should see all employees' records
  5. Should be able to delete records

---

## Browser Console Logging

With the fixed AuthContext, you'll see helpful logs:

### On Page Load:
```
🚀 Initializing auth...
✅ Existing session found: user@example.com
```

### On Sign In:
```
🔐 Auth state changed: SIGNED_IN Session exists
✅ User signed in: user@example.com
```

### On Sign Up:
```
🔐 Auth state changed: SIGNED_UP Session exists
✅ User signed up: user@example.com
Profile not found, retrying... (3 attempts left)
Profile not found, retrying... (2 attempts left)
✅ Profile loaded successfully
```

### If Problems:
```
❌ ERROR FETCHING USER PROFILE:
Error Code: 42P01
🚨 TABLE user_profiles DOES NOT EXIST!
📋 TO FIX THIS ERROR:
...
```

---

## Production Checklist

Before deploying:

- [ ] Re-enable email confirmations
- [ ] Add production URLs to redirect list
- [ ] Configure custom SMTP (optional)
- [ ] Set up custom email templates
- [ ] Enable RLS on all tables
- [ ] Test all auth flows in production
- [ ] Set up database backups
- [ ] Monitor Supabase logs

---

## Quick Reference

### Supabase Dashboard Locations:

| What | Where |
|------|-------|
| Redirect URLs | Authentication → URL Configuration |
| Email Settings | Authentication → Providers → Email |
| Email Templates | Authentication → Email Templates |
| Tables & Data | Table Editor |
| Run SQL | SQL Editor |
| API Keys | Project Settings → API |
| Logs | Logs (sidebar) |
| Backups | Database → Backups |

---

## Still Having Issues?

1. **Check browser console** (F12) - detailed error messages with emoji icons
2. **Check Supabase logs** - Dashboard → Logs
3. **Verify all steps** above were completed
4. **Try the test queries** in SQL Editor
5. **Review** [QUICK_FIX.md](./QUICK_FIX.md) and [SETUP_GUIDE.md](./SETUP_GUIDE.md)

---

**Made with ❤️ for SkyNet Wifi Services, Bhusawal**
