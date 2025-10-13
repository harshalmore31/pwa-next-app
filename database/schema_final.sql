-- ============================================
-- SkyNet Wifi Services - Final Database Schema
-- NO DROPS - Safe for fresh install
-- ============================================

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'employee' CHECK (role IN ('employee', 'admin')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);

-- Create is_admin function (SECURITY DEFINER prevents RLS recursion)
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

-- Grant permission to use function
GRANT EXECUTE ON FUNCTION is_admin TO authenticated;

-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Create policies (will skip if already exist)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE tablename = 'user_profiles'
        AND policyname = 'Users can view own profile'
    ) THEN
        CREATE POLICY "Users can view own profile"
        ON user_profiles FOR SELECT
        USING (auth.uid() = id);
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE tablename = 'user_profiles'
        AND policyname = 'Users can insert own profile'
    ) THEN
        CREATE POLICY "Users can insert own profile"
        ON user_profiles FOR INSERT
        WITH CHECK (auth.uid() = id);
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE tablename = 'user_profiles'
        AND policyname = 'Users can update own profile'
    ) THEN
        CREATE POLICY "Users can update own profile"
        ON user_profiles FOR UPDATE
        USING (auth.uid() = id);
    END IF;
END $$;

-- Create trigger function for auto-creating profiles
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
EXCEPTION
    WHEN unique_violation THEN
        RETURN new;
END;
$$;

-- Create trigger (drop first to avoid duplicates)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

-- Create service_records table
CREATE TABLE IF NOT EXISTS service_records (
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

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_service_employee_id ON service_records(employee_id);
CREATE INDEX IF NOT EXISTS idx_service_date ON service_records(date);
CREATE INDEX IF NOT EXISTS idx_service_status ON service_records(status);
CREATE INDEX IF NOT EXISTS idx_service_created_at ON service_records(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_service_type ON service_records(service_type);
CREATE INDEX IF NOT EXISTS idx_employee_status ON service_records(employee_id, status);
CREATE INDEX IF NOT EXISTS idx_service_type_status ON service_records(service_type, status);

-- Enable RLS
ALTER TABLE service_records ENABLE ROW LEVEL SECURITY;

-- Create policies for service_records
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE tablename = 'service_records'
        AND policyname = 'Employees can view own records'
    ) THEN
        CREATE POLICY "Employees can view own records"
        ON service_records FOR SELECT
        USING (auth.uid() = employee_id OR is_admin());
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE tablename = 'service_records'
        AND policyname = 'Employees can insert own records'
    ) THEN
        CREATE POLICY "Employees can insert own records"
        ON service_records FOR INSERT
        WITH CHECK (auth.uid() = employee_id OR is_admin());
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE tablename = 'service_records'
        AND policyname = 'Employees can update own records'
    ) THEN
        CREATE POLICY "Employees can update own records"
        ON service_records FOR UPDATE
        USING (auth.uid() = employee_id OR is_admin());
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies
        WHERE tablename = 'service_records'
        AND policyname = 'Admins can delete records'
    ) THEN
        CREATE POLICY "Admins can delete records"
        ON service_records FOR DELETE
        USING (is_admin());
    END IF;
END $$;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_service_records_updated_at ON service_records;
CREATE TRIGGER update_service_records_updated_at
    BEFORE UPDATE ON service_records
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create view for convenience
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

-- Grant permissions
GRANT SELECT ON service_records_with_employees TO authenticated;
GRANT ALL ON user_profiles TO authenticated;
GRANT ALL ON service_records TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Verification query (run separately to check)
-- SELECT tablename FROM pg_tables WHERE schemaname = 'public';
