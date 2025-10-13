-- ============================================
-- SkyNet Wifi Services - Database Schema v3
-- FIXED: Removes infinite recursion in RLS policies
-- ============================================

-- IMPORTANT: Run this entire script in Supabase SQL Editor

-- ============================================
-- 1. Clean up existing tables and policies
-- ============================================

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Employees can view own records" ON service_records;
DROP POLICY IF EXISTS "Admins can view all records" ON service_records;
DROP POLICY IF EXISTS "Employees can insert own records" ON service_records;
DROP POLICY IF EXISTS "Employees can update own records" ON service_records;
DROP POLICY IF EXISTS "Admins can update all records" ON service_records;
DROP POLICY IF EXISTS "Admins can delete records" ON service_records;

-- Drop existing tables (CAREFUL: This deletes data!)
DROP TABLE IF EXISTS service_records CASCADE;
DROP TABLE IF EXISTS user_profiles CASCADE;

-- Drop existing functions
DROP FUNCTION IF EXISTS handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;
DROP FUNCTION IF EXISTS is_admin() CASCADE;
DROP FUNCTION IF EXISTS get_user_role() CASCADE;

-- ============================================
-- 2. User Profiles Table
-- ============================================

CREATE TABLE user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'employee' CHECK (role IN ('employee', 'admin')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster role lookups
CREATE INDEX idx_user_profiles_role ON user_profiles(role);

-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 3. FIXED RLS Policies for user_profiles
-- ============================================

-- Allow users to view their own profile (no recursion)
CREATE POLICY "Users can view own profile"
    ON user_profiles
    FOR SELECT
    USING (auth.uid() = id);

-- Allow users to insert their own profile (for trigger)
CREATE POLICY "Users can insert own profile"
    ON user_profiles
    FOR INSERT
    WITH CHECK (auth.uid() = id);

-- Allow users to update their own profile (except role)
CREATE POLICY "Users can update own profile"
    ON user_profiles
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (
        auth.uid() = id
        AND role = (SELECT role FROM user_profiles WHERE id = auth.uid())
    );

-- ============================================
-- 4. Helper Function (No RLS recursion)
-- ============================================

-- Function to check if current user is admin
-- SECURITY DEFINER means it runs with elevated privileges, bypassing RLS
CREATE OR REPLACE FUNCTION is_admin(user_id UUID DEFAULT NULL)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM user_profiles
        WHERE id = COALESCE(user_id, auth.uid())
        AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION is_admin TO authenticated;

-- ============================================
-- 5. Auto-create user profile trigger
-- ============================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_profiles (id, email, full_name, role)
    VALUES (
        new.id,
        new.email,
        COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
        'employee'
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

-- ============================================
-- 6. Service Records Table
-- ============================================

CREATE TABLE service_records (
    id BIGSERIAL PRIMARY KEY,
    employee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    service_type TEXT NOT NULL CHECK (service_type IN (
        'Installation',
        'Repair',
        'Maintenance',
        'Add WiFi Plan',
        'Upgrade Plan',
        'Cancel Service'
    )),
    date DATE NOT NULL,
    cost_paid DECIMAL(10,2),
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Completed', 'Pending')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_service_employee_id ON service_records(employee_id);
CREATE INDEX idx_service_date ON service_records(date);
CREATE INDEX idx_service_status ON service_records(status);
CREATE INDEX idx_service_created_at ON service_records(created_at DESC);
CREATE INDEX idx_service_type ON service_records(service_type);
CREATE INDEX idx_employee_status ON service_records(employee_id, status);
CREATE INDEX idx_service_type_status ON service_records(service_type, status);

-- Enable RLS
ALTER TABLE service_records ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 7. FIXED RLS Policies for service_records
-- ============================================

-- Employees can view their own records
CREATE POLICY "Employees can view own records"
    ON service_records
    FOR SELECT
    USING (
        auth.uid() = employee_id
        OR is_admin()  -- Uses function instead of subquery
    );

-- Employees can insert their own records
CREATE POLICY "Employees can insert own records"
    ON service_records
    FOR INSERT
    WITH CHECK (
        auth.uid() = employee_id
        OR is_admin()
    );

-- Employees can update their own records, admins can update all
CREATE POLICY "Employees can update own records"
    ON service_records
    FOR UPDATE
    USING (
        auth.uid() = employee_id
        OR is_admin()
    );

-- Only admins can delete records
CREATE POLICY "Admins can delete records"
    ON service_records
    FOR DELETE
    USING (is_admin());

-- ============================================
-- 8. Updated_at Trigger
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_service_records_updated_at
    BEFORE UPDATE ON service_records
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 9. Useful View (no RLS issues)
-- ============================================

CREATE OR REPLACE VIEW service_records_with_employees AS
SELECT
    sr.*,
    up.full_name as employee_name,
    up.email as employee_email,
    up.role as employee_role
FROM service_records sr
LEFT JOIN user_profiles up ON sr.employee_id = up.id;

-- Grant access to authenticated users
GRANT SELECT ON service_records_with_employees TO authenticated;

-- ============================================
-- 10. Grant necessary permissions
-- ============================================

-- Grant table permissions to authenticated users
GRANT ALL ON user_profiles TO authenticated;
GRANT ALL ON service_records TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check tables exist
-- SELECT tablename FROM pg_tables WHERE schemaname = 'public';

-- Check RLS is enabled
-- SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';

-- Check policies exist
-- SELECT schemaname, tablename, policyname FROM pg_policies WHERE schemaname = 'public';

-- Check trigger exists
-- SELECT trigger_name FROM information_schema.triggers WHERE trigger_schema = 'public';

-- ============================================
-- DONE!
-- ============================================
-- Next steps:
-- 1. This script should run without errors
-- 2. Go to your app and try to sign up
-- 3. User profile should be created automatically
-- 4. No more infinite recursion errors!
-- 5. Check browser console for success messages
