# 🚨 QUICK FIX: "Error fetching user profile"

## The Problem

You're seeing this error because the **database tables don't exist yet** in your Supabase project.

---

## The Solution (5 minutes)

### 1️⃣ Open Your Supabase Dashboard

Go to: **https://supabase.com/dashboard** and select your project

---

### 2️⃣ Go to SQL Editor

Click **"SQL Editor"** in the left sidebar

---

### 3️⃣ Copy the Database Schema

In your project folder, open this file:
```
database/schema_v2_auth.sql
```

**Copy ALL 295 lines** (the entire file)

---

### 4️⃣ Run the SQL

1. In Supabase SQL Editor, click **"New Query"**
2. **Paste** everything you just copied
3. Click **"Run"** (or press Cmd/Ctrl + Enter)

You should see many "Success" messages.

---

### 5️⃣ Verify It Worked

1. Click **"Table Editor"** in the left sidebar
2. You should now see two tables:
   - ✅ `user_profiles`
   - ✅ `service_records`

If you see these tables, **you're done!** ✨

---

### 6️⃣ Restart Your App

In your terminal:
```bash
# Stop the server (Ctrl+C)
npm run dev
```

---

### 7️⃣ Test It

1. Go to **http://localhost:3000**
2. Click **"Create Account"**
3. Fill in your details
4. You should now be able to sign up successfully!

---

## Still Not Working?

### Check Your .env.local File

Make sure you have this file in your project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi... (long string)
```

**Get these values from:**
Supabase Dashboard → Project Settings → API

---

### Enable Email Authentication

1. Supabase Dashboard → **Authentication** → **Providers**
2. Make sure **"Email"** is **enabled** (green toggle)

---

## What the Schema Does

The SQL script creates:
- `user_profiles` table (stores user info and roles)
- `service_records` table (stores service data)
- Automatic trigger (creates profile when you sign up)
- Security policies (controls who can see what)
- Indexes (makes queries fast)

---

## Next Steps

Once this is working:

1. **Sign up** to create your account
2. **Make yourself admin**:
   - Go to Table Editor → user_profiles
   - Find your email
   - Change role from 'employee' to 'admin'
   - Sign out and back in
3. **Start adding service records!**

---

## Full Instructions

For complete setup instructions, see: **SETUP_GUIDE.md**

---

**Made with ❤️ for SkyNet Wifi Services, Bhusawal**
