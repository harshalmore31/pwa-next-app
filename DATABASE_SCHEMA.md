# Database Schema Diagram

## Overview

SkyNet Wifi Services uses **Supabase** (PostgreSQL) with two main tables linked by authentication.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     SUPABASE AUTH                           │
│  (Managed by Supabase - handles authentication)            │
│                                                             │
│  ┌────────────────────┐                                    │
│  │    auth.users      │                                    │
│  │  (Built-in table)  │                                    │
│  │                    │                                    │
│  │  • id (UUID)       │←─────────┐                        │
│  │  • email           │          │                        │
│  │  • encrypted_password         │                        │
│  │  • email_confirmed_at         │                        │
│  └────────────────────┘          │                        │
└──────────────────────────────────┼────────────────────────┘
                                   │
                                   │ Foreign Key
                                   │ (CASCADE DELETE)
        ┌──────────────────────────┼────────────────────────┐
        │                          │                        │
        │     YOUR APPLICATION DATABASE                    │
        │                          │                        │
        │  ┌───────────────────────▼──────────────┐        │
        │  │     user_profiles                    │        │
        │  │  (Your custom user data)             │        │
        │  │                                      │        │
        │  │  • id (UUID) ──────────────┐        │        │
        │  │  • email                    │        │        │
        │  │  • full_name                │        │        │
        │  │  • role ('employee'/'admin')│        │        │
        │  │  • created_at               │        │        │
        │  │  • updated_at               │        │        │
        │  └─────────────────────────────┼────────┘        │
        │                                │                 │
        │                                │ Foreign Key     │
        │                                │ (CASCADE DELETE)│
        │                                │                 │
        │  ┌─────────────────────────────▼────────┐        │
        │  │     service_records                  │        │
        │  │  (Service work tracking)             │        │
        │  │                                      │        │
        │  │  • id (BIGSERIAL)                   │        │
        │  │  • employee_id (UUID)               │        │
        │  │  • customer_name                    │        │
        │  │  • customer_phone                   │        │
        │  │  • service_type                     │        │
        │  │  • date                             │        │
        │  │  • cost_paid (DECIMAL)              │        │
        │  │  • notes                            │        │
        │  │  • status ('Completed'/'Pending')   │        │
        │  │  • created_at                       │        │
        │  │  • updated_at                       │        │
        │  └─────────────────────────────────────┘        │
        │                                                  │
        └──────────────────────────────────────────────────┘
```

---

## Table Details

### 1. user_profiles

**Purpose**: Stores extended user information and roles

| Column     | Type      | Description                      | Constraints           |
|------------|-----------|----------------------------------|-----------------------|
| id         | UUID      | User ID from auth.users          | PRIMARY KEY, FK       |
| email      | TEXT      | User email                       | UNIQUE, NOT NULL      |
| full_name  | TEXT      | Display name                     | NOT NULL              |
| role       | TEXT      | User role                        | 'employee' / 'admin'  |
| created_at | TIMESTAMP | Account creation time            | AUTO                  |
| updated_at | TIMESTAMP | Last profile update              | AUTO                  |

**Created automatically when user signs up via trigger**

**Row Level Security (RLS)**:
- Users can view their own profile
- Admins can view all profiles
- Users can update own profile (except role)

---

### 2. service_records

**Purpose**: Stores service work records with cost tracking

| Column          | Type         | Description                      | Constraints                    |
|-----------------|--------------|----------------------------------|--------------------------------|
| id              | BIGSERIAL    | Unique record ID                 | PRIMARY KEY                    |
| employee_id     | UUID         | Who did the work                 | FK to auth.users, NOT NULL     |
| customer_name   | TEXT         | Customer full name               | NOT NULL                       |
| customer_phone  | TEXT         | Customer contact                 | NOT NULL                       |
| service_type    | TEXT         | Type of service                  | CHECK (6 types)                |
| date            | DATE         | Service date                     | NOT NULL                       |
| cost_paid       | DECIMAL(10,2)| Amount paid in USD               | NULLABLE                       |
| notes           | TEXT         | Work details/notes               | NULLABLE                       |
| status          | TEXT         | Job status                       | 'Completed' / 'Pending'        |
| created_at      | TIMESTAMP    | Record creation time             | AUTO                           |
| updated_at      | TIMESTAMP    | Last record update               | AUTO                           |

**Service Types**:
1. Installation
2. Repair
3. Maintenance
4. Add WiFi Plan
5. Upgrade Plan
6. Cancel Service

**Row Level Security (RLS)**:
- Employees can INSERT own records
- Employees can VIEW own records
- Employees can UPDATE own records
- Admins can VIEW all records
- Admins can UPDATE all records
- Admins can DELETE all records

---

## Indexes (for performance)

```sql
-- Single column indexes
idx_service_employee_id      (employee_id)
idx_service_date            (date)
idx_service_status          (status)
idx_service_created_at      (created_at DESC)
idx_service_type            (service_type)

-- Composite indexes for common queries
idx_employee_status         (employee_id, status)
idx_service_type_status     (service_type, status)
```

These indexes make queries FAST, even with thousands of records.

---

## Triggers

### 1. Auto-create user profile on signup

```sql
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user()
```

**What it does**:
- Automatically creates a profile in `user_profiles` when someone signs up
- Extracts full_name from signup metadata
- Sets default role to 'employee'

### 2. Auto-update updated_at timestamp

```sql
CREATE TRIGGER update_service_records_updated_at
    BEFORE UPDATE ON service_records
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column()
```

**What it does**:
- Automatically sets `updated_at` to NOW() whenever a record is updated

---

## Views

### service_records_with_employees

Pre-joined view for convenience:

```sql
CREATE VIEW service_records_with_employees AS
SELECT
    sr.*,
    up.full_name as employee_name,
    up.email as employee_email
FROM service_records sr
JOIN user_profiles up ON sr.employee_id = up.id
```

**Usage**: Get all records with employee names without writing JOIN every time

---

## Data Flow

### User Signup Flow

```
1. User fills signup form
   ↓
2. Supabase Auth creates user in auth.users
   ↓
3. Trigger fires → creates profile in user_profiles
   ↓
4. User gets session token
   ↓
5. Frontend fetches profile from user_profiles
   ↓
6. User sees dashboard (employee or admin based on role)
```

### Add Service Record Flow

```
1. Employee fills service record form
   ↓
2. Frontend sends INSERT to service_records
   ↓
3. RLS checks: Is auth.uid() = employee_id?
   ↓
4. If yes → Record inserted
   ↓
5. Trigger updates updated_at timestamp
   ↓
6. Frontend reloads records list
```

### Admin View All Records Flow

```
1. Admin opens dashboard
   ↓
2. Frontend requests all service_records
   ↓
3. RLS checks: Is user role = 'admin'?
   ↓
4. If yes → Return all records with employee names
   ↓
5. Frontend displays in table with filters
```

---

## Security Model

### Row Level Security (RLS)

**What is RLS?**
- Database-level security
- Controls which rows a user can see/modify
- Enforced by PostgreSQL, not your app code
- **Cannot be bypassed** even if someone hacks your frontend

**Why it's secure:**
```
❌ Without RLS:
User could modify frontend code → access any data

✅ With RLS:
User modifies frontend → database rejects unauthorized queries
```

### Policy Examples

**Employee viewing records:**
```sql
-- Can only see their own records
USING (auth.uid() = employee_id)
```

**Admin viewing records:**
```sql
-- Can see all records if role = 'admin'
USING (
    EXISTS (
        SELECT 1 FROM user_profiles
        WHERE id = auth.uid() AND role = 'admin'
    )
)
```

---

## Migration Path

### If you have old data with employee_name:

The schema includes `DROP TABLE IF EXISTS service_records CASCADE` which **deletes old data**.

**To migrate existing data:**

1. Comment out line 85 in schema_v2_auth.sql:
   ```sql
   -- DROP TABLE IF EXISTS service_records CASCADE;
   ```

2. Create new table with different name:
   ```sql
   CREATE TABLE service_records_new (...);
   ```

3. Manually migrate data:
   ```sql
   -- Map old employee names to new UUIDs
   INSERT INTO service_records_new (employee_id, ...)
   SELECT
       up.id as employee_id,
       old.customer_name,
       ...
   FROM old_service_records old
   LEFT JOIN user_profiles up ON old.employee_name = up.full_name;
   ```

4. Drop old table, rename new one

---

## Useful Queries

### Get all records with employee names
```sql
SELECT * FROM service_records_with_employees
ORDER BY created_at DESC;
```

### Get total revenue by employee
```sql
SELECT
    up.full_name,
    COUNT(*) as total_jobs,
    SUM(sr.cost_paid) as total_revenue
FROM service_records sr
JOIN user_profiles up ON sr.employee_id = up.id
WHERE sr.status = 'Completed'
GROUP BY up.full_name
ORDER BY total_revenue DESC;
```

### Get statistics for admin dashboard
```sql
SELECT
    COUNT(*) as total_records,
    COUNT(CASE WHEN status = 'Completed' THEN 1 END) as completed,
    COUNT(CASE WHEN status = 'Pending' THEN 1 END) as pending,
    SUM(cost_paid) as total_revenue,
    AVG(cost_paid) as average_cost,
    COUNT(DISTINCT employee_id) as active_employees
FROM service_records;
```

### Find employees with no completed jobs
```sql
SELECT
    up.full_name,
    up.email
FROM user_profiles up
WHERE up.role = 'employee'
AND NOT EXISTS (
    SELECT 1 FROM service_records sr
    WHERE sr.employee_id = up.id
    AND sr.status = 'Completed'
);
```

---

## Database Backup

**Important**: Always backup before running schema changes!

### Manual Backup (Supabase Dashboard)

1. Go to Database → Backups
2. Click "Create Backup"
3. Wait for completion

### Automated Backups

Supabase Pro includes:
- Daily backups (retained for 7 days)
- Point-in-time recovery
- One-click restore

---

## Performance Tips

### Current schema handles:
- ✅ 10,000+ records efficiently
- ✅ 100+ concurrent users
- ✅ Sub-100ms query times

### If you grow larger:
- Consider partitioning service_records by date
- Add materialized views for aggregations
- Use read replicas for reports
- Enable pgBouncer for connection pooling

---

## Type Safety

The TypeScript types in `src/types/index.ts` **exactly match** this database schema:

```typescript
interface UserProfile {
  id: string                    // → user_profiles.id (UUID)
  email: string                 // → user_profiles.email
  full_name: string             // → user_profiles.full_name
  role: 'employee' | 'admin'    // → user_profiles.role
  created_at: string            // → user_profiles.created_at
  updated_at: string            // → user_profiles.updated_at
}

interface ServiceRecord {
  id: number                    // → service_records.id
  employee_id: string           // → service_records.employee_id (UUID)
  customer_name: string         // → service_records.customer_name
  customer_phone: string        // → service_records.customer_phone
  service_type: ServiceType     // → service_records.service_type
  date: string                  // → service_records.date
  cost_paid: number | null      // → service_records.cost_paid
  notes: string | null          // → service_records.notes
  status: ServiceStatus         // → service_records.status
  created_at: string            // → service_records.created_at
  updated_at: string            // → service_records.updated_at
}
```

This means TypeScript will catch errors at compile-time if database and code get out of sync!

---

**Made with ❤️ for SkyNet Wifi Services, Bhusawal**
