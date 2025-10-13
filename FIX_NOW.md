# 🔥 FIX NOW - 2 Minutes

## The Problem

**Error**: `infinite recursion detected in policy for relation "user_profiles"`
**Cause**: RLS policies had circular dependency
**Result**: Infinite loading screen

---

## The Solution

### Step 1: Run New Schema (1 minute)

1. Open: https://supabase.com/dashboard
2. Click: **SQL Editor**
3. Open file: `database/schema_v3_fixed.sql`
4. **Copy ALL** (entire file)
5. **Paste** in SQL Editor
6. Click **Run**

✅ You should see "Success" messages

---

### Step 2: Test (30 seconds)

1. Go back to your app: http://localhost:3000
2. Refresh the page
3. **Sign out** if you're stuck
4. **Sign up** with a new account (or sign in)
5. Should work now!

---

## What Was Fixed

### Before (❌ Broken):
```sql
-- This caused infinite recursion:
CREATE POLICY "Admins can view all profiles"
ON user_profiles
USING (
    EXISTS (
        SELECT 1 FROM user_profiles  -- ❌ Querying same table!
        WHERE id = auth.uid() AND role = 'admin'
    )
);
```

### After (✅ Fixed):
```sql
-- Using a function instead (no recursion):
CREATE FUNCTION is_admin() ...  -- Function doesn't trigger RLS

CREATE POLICY "Admins can view all profiles"
ON user_profiles
USING (is_admin());  -- ✅ Uses function, no recursion!
```

---

## Expected Result

### Browser Console Should Show:
```
🚀 Initializing auth...
✅ Existing session found: your@email.com
✅ Profile loaded: Your Name (employee)
```

### You Should See:
- Login screen (if not logged in)
- Employee dashboard (if you're an employee)
- Admin dashboard (if you're an admin)

---

## If Still Not Working

### Clear Everything:
```bash
# Stop the dev server
Ctrl+C

# Clear browser data
# Chrome: Cmd+Shift+Delete → Clear "Cookies" and "Cached images"

# Restart dev server
npm run dev
```

### Then:
1. Go to http://localhost:3000
2. Sign up with a **brand new email**
3. Should work immediately

---

## To Make Yourself Admin

1. Supabase Dashboard → **Table Editor**
2. Click **user_profiles** table
3. Find your email
4. Change `role` from `'employee'` to `'admin'`
5. **Save**
6. Sign out and sign in
7. You're now admin!

---

## That's It!

The schema is now fixed. No more infinite recursion. App should load properly.
