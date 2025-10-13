-- ============================================
-- WiFi Service Dashboard - Enhanced Schema with Auth
-- Version 2.0 - Supabase Authentication Integration
-- ============================================

-- IMPORTANT: Run this in your Supabase SQL Editor
-- This schema adds Supabase Auth integration and enhanced service records

-- ============================================
-- 1. User Profiles Table (linked to auth.users)
-- ============================================

CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'employee' CHECK (role IN ('employee', 'admin')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on user_profiles
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Policies for user_profiles
-- Users can read their own profile
CREATE POLICY "Users can view own profile"
    ON user_profiles
    FOR SELECT
    USING (auth.uid() = id);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
    ON user_profiles
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Users can update their own profile (except role)
CREATE POLICY "Users can update own profile"
    ON user_profiles
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (
        auth.uid() = id
        AND role = (SELECT role FROM user_profiles WHERE id = auth.uid())
    );

-- ============================================
-- 2. Trigger to auto-create user profile on signup
-- ============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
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

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- 3. Enhanced Service Records Table
-- ============================================

-- Drop old table (CAUTION: This will delete existing data!)
-- Comment out the next line if you want to migrate data instead
DROP TABLE IF EXISTS service_records CASCADE;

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

-- ============================================
-- 4. Performance Indexes
-- ============================================

CREATE INDEX idx_service_employee_id ON service_records(employee_id);
CREATE INDEX idx_service_date ON service_records(date);
CREATE INDEX idx_service_status ON service_records(status);
CREATE INDEX idx_service_created_at ON service_records(created_at DESC);
CREATE INDEX idx_service_type ON service_records(service_type);

-- Composite indexes for common queries
CREATE INDEX idx_employee_status ON service_records(employee_id, status);
CREATE INDEX idx_service_type_status ON service_records(service_type, status);

-- ============================================
-- 5. Updated_at Trigger for service_records
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_service_records_updated_at ON service_records;

CREATE TRIGGER update_service_records_updated_at
    BEFORE UPDATE ON service_records
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 6. Row Level Security (RLS) for service_records
-- ============================================

ALTER TABLE service_records ENABLE ROW LEVEL SECURITY;

-- Employees can view their own records
CREATE POLICY "Employees can view own records"
    ON service_records
    FOR SELECT
    USING (auth.uid() = employee_id);

-- Admins can view all records
CREATE POLICY "Admins can view all records"
    ON service_records
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Employees can insert their own records
CREATE POLICY "Employees can insert own records"
    ON service_records
    FOR INSERT
    WITH CHECK (auth.uid() = employee_id);

-- Employees can update their own records
CREATE POLICY "Employees can update own records"
    ON service_records
    FOR UPDATE
    USING (auth.uid() = employee_id);

-- Admins can update all records (for corrections)
CREATE POLICY "Admins can update all records"
    ON service_records
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Admins can delete any record
CREATE POLICY "Admins can delete records"
    ON service_records
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM user_profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ============================================
-- 7. Useful Views for Queries
-- ============================================

-- View: Service records with employee details
CREATE OR REPLACE VIEW service_records_with_employees AS
SELECT
    sr.*,
    up.full_name as employee_name,
    up.email as employee_email
FROM service_records sr
JOIN user_profiles up ON sr.employee_id = up.id;

-- Grant access to the view
GRANT SELECT ON service_records_with_employees TO authenticated;

-- ============================================
-- 8. Helper Functions
-- ============================================

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM user_profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get current user's role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
BEGIN
    RETURN (
        SELECT role FROM user_profiles
        WHERE id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 9. Sample Data (Optional - for testing)
-- ============================================

/*
-- After creating a user via Supabase Auth, you can insert sample records like this:
-- Replace 'user-uuid-here' with actual user UUID from auth.users

INSERT INTO service_records (employee_id, customer_name, customer_phone, service_type, date, cost_paid, notes, status) VALUES
('user-uuid-here', 'John Doe', '555-0101', 'Installation', '2025-01-10', 150.00, 'New router installation', 'Completed'),
('user-uuid-here', 'Jane Smith', '555-0102', 'Repair', '2025-01-11', 75.50, 'Fixed connectivity issues', 'Completed'),
('user-uuid-here', 'Bob Johnson', '555-0103', 'Add WiFi Plan', '2025-01-12', 299.99, 'Premium plan subscription', 'Pending');
*/

-- ============================================
-- 10. Admin Role Assignment
-- ============================================

/*
-- To make a user an admin, run this query:
-- (Replace 'admin@example.com' with the actual admin email)

UPDATE user_profiles
SET role = 'admin'
WHERE email = 'admin@example.com';
*/

-- ============================================
-- 11. Useful Queries for Testing
-- ============================================

-- View all user profiles
-- SELECT * FROM user_profiles;

-- View all service records with employee names
-- SELECT * FROM service_records_with_employees ORDER BY created_at DESC;

-- Get statistics
-- SELECT
--     COUNT(*) as total_records,
--     COUNT(CASE WHEN status = 'Completed' THEN 1 END) as completed,
--     COUNT(CASE WHEN status = 'Pending' THEN 1 END) as pending,
--     SUM(cost_paid) as total_revenue,
--     COUNT(DISTINCT employee_id) as active_employees
-- FROM service_records;

-- ============================================
-- Setup Complete!
-- ============================================
-- Next steps:
-- 1. Enable Email Auth in Supabase Dashboard > Authentication > Providers
-- 2. Configure Email Templates for password reset
-- 3. Set up email service (SMTP or Supabase's default)
-- 4. Update .env.local with Supabase URL and anon key
-- 5. Run npm run dev and test authentication flow
