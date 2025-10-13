# 📋 WiFi Service Dashboard - Blueprint Plan

**Project Name**: WiFi Service Employee Record Tracking System  
**Version**: 1.0  
**Date**: October 13, 2025  
**Status**: Implementation Complete ✅

---

## 🎯 Executive Summary

### Problem Statement
A WiFi service company needs a simple, efficient system to track and manage service records performed by field employees. Current challenges include:
- No centralized record-keeping system
- Difficulty tracking employee performance
- No visibility into completed vs pending work
- Manual paper-based tracking is error-prone
- Admin cannot easily view all employee activities

### Solution Overview
A lightweight, serverless web dashboard with role-based access (Employee & Admin) that enables:
- Employees to log service records in real-time
- Admins to monitor all activities with filtering capabilities
- Cloud-based storage for accessibility from anywhere
- Zero infrastructure maintenance required

---

## 🏗️ System Architecture

### High-Level Architecture
```
┌─────────────────────────────────────────────────────────┐
│                    CLIENT LAYER                          │
│  ┌────────────┐  ┌────────────┐  ┌─────────────┐       │
│  │  Employee  │  │   Admin    │  │  Any Device │       │
│  │  Browser   │  │  Browser   │  │ Mobile/PC   │       │
│  └────────────┘  └────────────┘  └─────────────┘       │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ HTTPS
                     │
┌────────────────────▼────────────────────────────────────┐
│               SINGLE Next Js PWA FILE                           │
│  ┌──────────────────────────────────────────────────┐  │
│  │  • Next JS (UI Components)                │  │
│  │  • CSS Styling (Embedded)                        │  │
│  │  • JavaScript Logic (Embedded)                   │  │
│  │  • Supabase Client Integration                   │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ Supabase JS SDK
                     │
┌────────────────────▼────────────────────────────────────┐
│              SUPABASE BACKEND (Serverless)               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  PostgreSQL  │  │  RESTful API │  │  Real-time   │  │
│  │  Database    │  │  Auto-gen    │  │  Subscript.  │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### Technology Stack

**Frontend:**
- Next JS PWA
- Vanilla JavaScript (Logic, no frameworks)
- Supabase JS Client Library (v2)

**Backend:**
- Supabase (Backend-as-a-Service)
  - PostgreSQL Database
  - Auto-generated REST API
  - Row Level Security (RLS)
  - Real-time capabilities

**Hosting:**
- Static file hosting (Any CDN/server)
- Vercel

---

## 👥 User Roles & Permissions

### Role 1: Employee
**Access Level:** Limited (Own records only)

**Capabilities:**
- ✅ Add new service records
- ✅ View their own submitted records
- ✅ See personal statistics
- ❌ Cannot view other employees' records
- ❌ Cannot delete records
- ❌ No access to admin dashboard

**Use Case:**
Field technician finishes WiFi installation at customer site → Opens dashboard on phone → Logs customer details, work done, and status → Submits record → Moves to next job

---

### Role 2: Admin
**Access Level:** Full (All records)

**Capabilities:**
- ✅ View all employee records
- ✅ Filter by employee name
- ✅ Filter by service type
- ✅ Filter by status (Completed/Pending)
- ✅ See overall statistics dashboard
- ✅ Monitor employee performance
- ❌ Cannot add records (not a field worker)

**Use Case:**
Manager opens dashboard → Sees 45 total jobs this week → Filters by "Pending" status → Identifies 5 incomplete jobs → Contacts respective employees → Monitors completion

---

## 🗄️ Database Design

!! Note : keep database simple, create an folder database and keep the psql schema in that folder !!!

### Table: `service_records`

```sql
CREATE TABLE service_records (
    id              BIGSERIAL PRIMARY KEY,
    employee_name   TEXT NOT NULL,
    customer_name   TEXT NOT NULL,
    customer_phone  TEXT NOT NULL,
    service_type    TEXT NOT NULL CHECK (IN 'Installation', 'Repair', 'Maintenance'),
    date            DATE NOT NULL,
    notes           TEXT,
    status          TEXT NOT NULL DEFAULT 'Pending' CHECK (IN 'Completed', 'Pending'),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);
```

### Indexes (Performance Optimization)
```sql
CREATE INDEX idx_employee_name ON service_records(employee_name);
CREATE INDEX idx_date ON service_records(date);
CREATE INDEX idx_status ON service_records(status);
CREATE INDEX idx_created_at ON service_records(created_at DESC);
```

**Rationale:**
- `employee_name` index: Fast filtering by employee
- `date` index: Quick date-range queries
- `status` index: Efficient pending/completed filtering
- `created_at` index: Fast recent records retrieval

### Data Retention Policy
- **Current Plan**: Indefinite storage
- **Future Consideration**: Archive records older than 2 years to separate table
- **Backup**: Supabase handles automatic backups

---

## 🔄 User Flows

### Employee Flow - Adding a Record

```
┌─────────────────┐
│  Open Dashboard │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Enter Name      │
│ Select "Employee"│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Employee Dashboard│
│ Loads            │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Click "Add Record"│
│ Tab              │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Fill Form:      │
│ • Customer Name │
│ • Phone         │
│ • Service Type  │
│ • Date          │
│ • Notes         │
│ • Status        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Click "Save"    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Record Saved to │
│ Supabase        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Success Message │
│ Form Resets     │
└─────────────────┘
```

### Admin Flow - Monitoring Records

```
┌─────────────────┐
│  Open Dashboard │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Enter Name      │
│ Select "Admin"  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Admin Dashboard │
│ Loads           │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ See Statistics: │
│ • Total Records │
│ • Completed     │
│ • Pending       │
│ • Active Emps   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Apply Filters:  │
│ • By Employee   │
│ • By Type       │
│ • By Status     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ View Filtered   │
│ Records Table   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Identify Issues │
│ Take Action     │
└─────────────────┘
```

---

## 🎨 UI/UX Design Principles

### Design Philosophy
- **Simplicity First**: No clutter, essential features only
- **Mobile-First**: Field employees use phones primarily
- **Intuitive Navigation**: Minimal clicks to complete tasks
- **Visual Hierarchy**: Important info stands out
- **Feedback**: Instant confirmation of actions

### Color Scheme
```
Primary:   #667eea (Purple Blue) - Action buttons, headers
Secondary: #764ba2 (Deep Purple) - Gradients, accents
Success:   #d4edda (Light Green) - Completed status
Warning:   #fff3cd (Light Yellow) - Pending status
Error:     #f8d7da (Light Red) - Error messages
Neutral:   #f8f9fa (Light Gray) - Backgrounds
```

### Typography
- Font Family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif
- Headers: 2.5em (Bold)
- Body: 1em (Regular)
- Mobile: Scales down automatically

### Responsive Breakpoints
- Use the existing PWA blueprint 

---

## 🔐 Security Architecture

### Current Implementation (v1.0)
**Security Level**: Basic (Suitable for internal team use)

**Measures:**
1. **Supabase Anon Key**: Public key with limited permissions
2. **Row Level Security (RLS)**: Enabled but permissive policy
3. **HTTPS**: Enforced for all connections
4. **Input Validation**: Client-side form validation
5. **SQL Injection Protection**: Supabase client handles parameterization

**Current Policy:**
```sql
-- Allows all operations with anon key
CREATE POLICY "Enable all access"
ON service_records
FOR ALL
USING (true)
WITH CHECK (true);
```

**Limitations:**
- ❌ No user authentication
- ❌ Anyone with link can access
- ❌ Role selection is trust-based (honor system)

---

## 📖 Glossary

**Supabase**: Open-source Firebase alternative, provides backend-as-a-service  
**RLS**: Row Level Security - PostgreSQL feature for data access control  
**API**: Application Programming Interface - how systems talk to each other  
**CDN**: Content Delivery Network - fast global file delivery  
**CRUD**: Create, Read, Update, Delete - basic database operations  
**SLA**: Service Level Agreement - guaranteed uptime percentage  
**KPI**: Key Performance Indicator - measurable success metric  
**JWT**: JSON Web Token - secure authentication token  

---

**End of Blueprint Document**

---

**Next Steps:**
1. Deploy to production (Netlify)
2. Train all employees (Week 1)
3. Monitor usage (Daily for first week)
4. Gather feedback (End of Week 1)
5. Plan v1.5 enhancements (Month 2)

---

**Questions? Contact Project Lead**

**Document Version**: 1.0  
**Last Updated**: October 13, 2025  
**Status**: Living Document (will be updated as project evolves)