# 🔍 Diagnose: Records Not Saving

## Step 1: Check Browser Console

Open DevTools (F12) → Console tab

Try to add a record and look for errors. Common errors:

### ❌ "relation 'service_records' does not exist"
**Fix**: Run `database/schema_final.sql` in Supabase SQL Editor

### ❌ "new row violates row-level security policy"
**Fix**: RLS policy issue - see Step 3 below

### ❌ "null value in column 'employee_id'"
**Fix**: User not authenticated properly

---

## Step 2: Verify Schema is Set Up

### In Supabase Dashboard:

1. Go to **Table Editor**
2. Check these tables exist:
   - ✅ `user_profiles`
   - ✅ `service_records`

If missing, run `database/schema_final.sql`

---

## Step 3: Check RLS Policies

### In Supabase Dashboard → Authentication → Policies:

**For `service_records` table, should see:**
- ✅ "Employees can view own records"
- ✅ "Employees can insert own records"
- ✅ "Employees can update own records"
- ✅ "Admins can delete records"

**If missing**, run this in SQL Editor:

```sql
-- Check if policies exist
SELECT schemaname, tablename, policyname
FROM pg_policies
WHERE schemaname = 'public';
```

Should show 7 policies total (3 for user_profiles, 4 for service_records).

---

## Step 4: Test Insert Manually

### In Supabase SQL Editor, run:

```sql
-- First, check if you have a user profile
SELECT * FROM user_profiles;
```

If empty, your profile wasn't created. Sign up again.

If you have a profile, test insert:

```sql
-- Replace YOUR_USER_ID with actual UUID from above query
INSERT INTO service_records (
    employee_id,
    customer_name,
    customer_phone,
    service_type,
    date,
    cost_paid,
    status
) VALUES (
    'YOUR_USER_ID',
    'Test Customer',
    '555-0000',
    'Installation',
    CURRENT_DATE,
    100.00,
    'Completed'
);
```

### If this fails with RLS error:

The policies aren't set up correctly. Re-run `schema_final.sql`.

---

## Step 5: Check Network Tab

In DevTools:
1. Go to **Network** tab
2. Try to save a record
3. Look for a request to Supabase (will have `supabase.co` in URL)
4. Click on it
5. Check:
   - **Status**: Should be `201 Created` (success) or `4xx` (error)
   - **Response**: Shows the error message

---

## Step 6: Verify Auth Token

In DevTools Console, run:

```javascript
// Check if user is authenticated
console.log('Supabase session:', await supabase.auth.getSession())
console.log('User ID:', (await supabase.auth.getSession()).data.session?.user.id)
```

Should show:
```
Supabase session: { data: { session: { user: { id: "..." } } } }
User ID: "some-uuid-here"
```

If `session: null`, you're not logged in.

---

## Quick Test Checklist

Run these in order:

1. [ ] Schema run in Supabase → `database/schema_final.sql`
2. [ ] Tables exist → Table Editor shows `user_profiles` and `service_records`
3. [ ] User profile exists → `SELECT * FROM user_profiles;`
4. [ ] Signed in → Browser console shows user ID
5. [ ] Try to save record → Check console for error
6. [ ] Copy exact error message → Send to developer

---

## Most Common Issue

**90% of the time it's**: Schema not run yet!

**Solution**:
1. Open Supabase Dashboard
2. Go to SQL Editor
3. Open `database/schema_final.sql`
4. Copy everything
5. Paste in SQL Editor
6. Click Run
7. Wait for "Success" messages
8. Refresh your app
9. Try again

---

## If Still Not Working

Send me:
1. ✅ Exact error from browser console
2. ✅ Output from: `SELECT * FROM user_profiles;`
3. ✅ Output from: `SELECT tablename FROM pg_tables WHERE schemaname = 'public';`
4. ✅ Screenshot of Network tab when saving
