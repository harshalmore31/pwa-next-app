-- ============================================
-- WiFi Service Dashboard - Database Schema
-- ============================================
-- This schema defines the database structure for the WiFi Service Employee Record Tracking System

-- Drop existing table if needed (use with caution in production)
-- DROP TABLE IF EXISTS service_records CASCADE;

-- ============================================
-- Main Table: service_records
-- ============================================
CREATE TABLE IF NOT EXISTS service_records (
    id              BIGSERIAL PRIMARY KEY,
    employee_name   TEXT NOT NULL,
    customer_name   TEXT NOT NULL,
    customer_phone  TEXT NOT NULL,
    service_type    TEXT NOT NULL CHECK (service_type IN ('Installation', 'Repair', 'Maintenance')),
    date            DATE NOT NULL,
    notes           TEXT,
    status          TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Completed', 'Pending')),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Performance Indexes
-- ============================================
-- Index for filtering by employee name (used in employee dashboard and admin filters)
CREATE INDEX IF NOT EXISTS idx_employee_name ON service_records(employee_name);

-- Index for date-based queries (useful for reports and filtering)
CREATE INDEX IF NOT EXISTS idx_date ON service_records(date);

-- Index for status filtering (completed/pending queries)
CREATE INDEX IF NOT EXISTS idx_status ON service_records(status);

-- Index for recent records (admin dashboard, ordered by creation time)
CREATE INDEX IF NOT EXISTS idx_created_at ON service_records(created_at DESC);

-- Composite index for common filter combinations
CREATE INDEX IF NOT EXISTS idx_employee_status ON service_records(employee_name, status);
CREATE INDEX IF NOT EXISTS idx_service_type_status ON service_records(service_type, status);

-- ============================================
-- Triggers for updated_at timestamp
-- ============================================
-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to call the function before any update
DROP TRIGGER IF EXISTS update_service_records_updated_at ON service_records;
CREATE TRIGGER update_service_records_updated_at
    BEFORE UPDATE ON service_records
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Row Level Security (RLS) Policies
-- ============================================
-- Enable RLS on the table
ALTER TABLE service_records ENABLE ROW LEVEL SECURITY;

-- Policy: Allow all operations for now (v1.0 - Simple authentication)
-- In production, you should implement proper authentication and restrict access
DROP POLICY IF EXISTS "Enable all access for anon users" ON service_records;
CREATE POLICY "Enable all access for anon users"
    ON service_records
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- ============================================
-- Sample Data (Optional - for testing)
-- ============================================
-- Uncomment below to insert sample data for testing

/*
INSERT INTO service_records (employee_name, customer_name, customer_phone, service_type, date, notes, status) VALUES
('John Smith', 'Alice Johnson', '555-0101', 'Installation', '2025-10-10', 'New WiFi router installation in living room. Connected 5 devices.', 'Completed'),
('John Smith', 'Bob Williams', '555-0102', 'Repair', '2025-10-11', 'Fixed intermittent connection issues. Replaced faulty cable.', 'Completed'),
('Sarah Davis', 'Charlie Brown', '555-0103', 'Maintenance', '2025-10-12', 'Routine maintenance check. Updated firmware.', 'Pending'),
('Sarah Davis', 'Diana Prince', '555-0104', 'Installation', '2025-10-12', 'Mesh network setup for large home. 3 access points installed.', 'Completed'),
('Mike Wilson', 'Eve Martinez', '555-0105', 'Repair', '2025-10-13', 'Diagnosed slow speeds. Optimized channel settings.', 'Pending');
*/

-- ============================================
-- Useful Queries for Testing
-- ============================================

-- View all records
-- SELECT * FROM service_records ORDER BY created_at DESC;

-- View records by employee
-- SELECT * FROM service_records WHERE employee_name = 'John Smith' ORDER BY date DESC;

-- View pending records
-- SELECT * FROM service_records WHERE status = 'Pending' ORDER BY date;

-- Count records by employee
-- SELECT employee_name, COUNT(*) as total_records FROM service_records GROUP BY employee_name;

-- Count records by status
-- SELECT status, COUNT(*) as count FROM service_records GROUP BY status;

-- Statistics summary
-- SELECT
--     COUNT(*) as total_records,
--     COUNT(CASE WHEN status = 'Completed' THEN 1 END) as completed,
--     COUNT(CASE WHEN status = 'Pending' THEN 1 END) as pending,
--     COUNT(DISTINCT employee_name) as unique_employees
-- FROM service_records;

-- ============================================
-- Notes
-- ============================================
-- 1. Run this schema in your Supabase SQL Editor
-- 2. Make sure to enable Row Level Security in Supabase dashboard
-- 3. The current RLS policy allows all access - update this for production use
-- 4. Indexes are optimized for common query patterns in the application
-- 5. The updated_at trigger automatically updates timestamp on record changes
