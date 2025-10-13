-- SkyNet Wifi Services Database Schema v3
-- Run this entire script in Supabase SQL Editor

-- Step 1: Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON user_profiles;
DROP POLICY IF EXISTS "Employees can view own records" ON service_records;
DROP POLICY IF EXISTS "Admins can view all records" ON service_records;
DROP POLICY IF EXISTS "Employees can insert own records" ON service_records;
DROP POLICY IF EXISTS "Employees can update own records" ON service_records;
DROP POLICY IF EXISTS "Admins can update all records" ON service_records;
DROP POLICY IF EXISTS "Admins can delete records" ON service_records;

-- Step 2: Drop existing tables
DROP TABLE IF EXISTS service_records CASCADE;
DROP TABLE IF EXISTS user_profiles CASCADE;

-- Step 3: Drop existing functions
DROP FUNCTION IF EXISTS handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;
DROP FUNCTION IF EXISTS is_admin() CASCADE;

-- Step 4: Create user_profiles table
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'employee' CHECK (role IN ('employee', 'admin')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_user_profiles_role ON user_profiles(role);

-- Step 5: Create helper function (NO RECURSION)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM user_profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$;

GRANT EXECUTE ON FUNCTION is_admin TO authenticated;

-- Step 6: Enable RLS on user_profiles
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Step 7: Create RLS policies for user_profiles
CREATE POLICY "Users can view own profile"
ON user_profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
ON user_profiles FOR INSERT
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
ON user_profiles FOR UPDATE
USING (auth.uid() = id);

-- Step 8: Create trigger function
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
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
$$;

-- Step 9: Create trigger
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION handle_new_user();

-- Step 10: Create service_records table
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

-- Step 11: Create indexes
CREATE INDEX idx_service_employee_id ON service_records(employee_id);
CREATE INDEX idx_service_date ON service_records(date);
CREATE INDEX idx_service_status ON service_records(status);
CREATE INDEX idx_service_created_at ON service_records(created_at DESC);
CREATE INDEX idx_service_type ON service_records(service_type);
CREATE INDEX idx_employee_status ON service_records(employee_id, status);
CREATE INDEX idx_service_type_status ON service_records(service_type, status);

-- Step 12: Enable RLS on service_records
ALTER TABLE service_records ENABLE ROW LEVEL SECURITY;

-- Step 13: Create RLS policies for service_records (using is_admin function)
CREATE POLICY "Employees can view own records"
ON service_records FOR SELECT
USING (auth.uid() = employee_id OR is_admin());

CREATE POLICY "Employees can insert own records"
ON service_records FOR INSERT
WITH CHECK (auth.uid() = employee_id OR is_admin());

CREATE POLICY "Employees can update own records"
ON service_records FOR UPDATE
USING (auth.uid() = employee_id OR is_admin());

CREATE POLICY "Admins can delete records"
ON service_records FOR DELETE
USING (is_admin());

-- Step 14: Create update trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- Step 15: Create update triggers
CREATE TRIGGER update_service_records_updated_at
BEFORE UPDATE ON service_records
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at
BEFORE UPDATE ON user_profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Step 16: Create view
CREATE OR REPLACE VIEW service_records_with_employees AS
SELECT
    sr.id,
    sr.employee_id,
    sr.customer_name,
    sr.customer_phone,
    sr.service_type,
    sr.date,
    sr.cost_paid,
    sr.notes,
    sr.status,
    sr.created_at,
    sr.updated_at,
    up.full_name as employee_name,
    up.email as employee_email,
    up.role as employee_role
FROM service_records sr
LEFT JOIN user_profiles up ON sr.employee_id = up.id;

GRANT SELECT ON service_records_with_employees TO authenticated;

-- Step 17: Grant permissions
GRANT ALL ON user_profiles TO authenticated;
GRANT ALL ON service_records TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Done! Schema created successfully
