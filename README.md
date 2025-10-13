# SkyNet Wifi Services, Bhusawal - Service Management System

A Progressive Web App (PWA) for managing WiFi service employee records, built with Next.js 15, React 19, Supabase Authentication, and a modern blue/white/black color scheme.

---

## 🚀 Getting Started

### Having Issues? Start Here:

- **🚨 Getting "Error fetching user profile"?** → See [QUICK_FIX.md](./QUICK_FIX.md)
- **📋 Step-by-step setup guide** → See [SETUP_GUIDE.md](./SETUP_GUIDE.md)
- **🗄️ Understanding the database** → See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)

### Quick Setup (5 minutes):

1. Run the SQL schema in Supabase (see [QUICK_FIX.md](./QUICK_FIX.md))
2. Add environment variables to `.env.local`
3. Restart dev server: `npm run dev`
4. Sign up at http://localhost:3000

**Full instructions below** ↓

---

## Features

### Authentication & Security
- **Email/Password Authentication** powered by Supabase Auth
- **Password Reset** functionality via email
- **Role-Based Access Control** (Employee and Admin roles)
- **Row Level Security** (RLS) policies for data protection
- **Session Management** with automatic refresh

### For Employees
- Add new service records with cost tracking
- View personal service history
- Track 6 service types:
  - Installation
  - Repair
  - Maintenance
  - Add WiFi Plan
  - Upgrade Plan
  - Cancel Service
- Mobile-first responsive design
- Works offline with PWA capabilities

### For Admins
- View all service records across all employees
- Real-time statistics dashboard:
  - Total records
  - Completed/pending counts
  - Active employees
  - **Total revenue tracking**
  - **Average cost per job**
- Filter by employee, service type, and status
- **Delete records** with confirmation
- **Edit records** (coming soon)
- Comprehensive data view with employee names and costs

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS v4
- **Backend**: Supabase (PostgreSQL + Authentication + REST API)
- **Authentication**: Supabase Auth with email/password
- **Database**: PostgreSQL with Row Level Security
- **PWA**: Service Worker, Web Manifest, Offline Support
- **Styling**: Modern 3-color scheme (Black, White, Blue #2563eb)

## Quick Start

### Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   cd Skynet
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**

   a. **Create a Supabase account** at [https://supabase.com](https://supabase.com)

   b. **Create a new project** (choose a strong database password)

   c. **Enable Email Authentication**
      - Go to Authentication > Providers
      - Enable "Email" provider
      - Configure email templates if desired
      - For development, you can disable email confirmations (Authentication > Settings > "Enable email confirmations" = OFF)

   d. **Run the database schema**
      - Go to SQL Editor in Supabase dashboard
      - Open the `database/schema_v2_auth.sql` file from this project
      - Copy and paste the entire SQL script
      - Click "Run" to execute
      - This will create:
        - `user_profiles` table (linked to auth.users)
        - `service_records` table with enhanced fields
        - Automatic trigger to create user profiles on signup
        - Row Level Security policies for employees and admins
        - Indexes for optimal performance

   e. **Get your Supabase credentials**
      - Go to Project Settings > API
      - Copy:
        - Project URL
        - anon (public) key

4. **Configure environment variables**
   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local` and add your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

7. **Create your first admin account**

   a. Sign up through the application (you'll be an employee by default)

   b. Go to Supabase Dashboard > Table Editor > user_profiles

   c. Find your user record and change the `role` field from `'employee'` to `'admin'`

   d. Sign out and sign back in to see admin features

## Project Structure

```
Skynet/
├── database/
│   ├── schema_v2_auth.sql        # Enhanced PostgreSQL schema with auth
│   └── schema.sql                # Legacy schema (v1)
├── src/
│   ├── app/
│   │   ├── layout.tsx            # Root layout with metadata
│   │   ├── page.tsx              # Main dashboard with auth
│   │   ├── globals.css           # Global styles (blue theme)
│   │   └── reset-password/
│   │       └── page.tsx          # Password reset page
│   ├── components/
│   │   ├── auth/
│   │   │   ├── AuthSection.tsx         # Auth view switcher
│   │   │   ├── LoginForm.tsx           # Email/password login
│   │   │   ├── SignupForm.tsx          # User registration
│   │   │   ├── ForgotPasswordForm.tsx  # Password reset request
│   │   │   └── ResetPasswordForm.tsx   # New password entry
│   │   ├── dashboard/
│   │   │   ├── EmployeeSection.tsx     # Employee dashboard (enhanced)
│   │   │   └── AdminSection.tsx        # Admin dashboard (enhanced)
│   │   ├── shared/
│   │   │   ├── StatusBadge.tsx         # Status indicator
│   │   │   ├── StatsCard.tsx           # Statistics card
│   │   │   └── RecordsTable.tsx        # Records table (with actions)
│   │   └── PWAManager.tsx        # PWA installation manager
│   ├── context/
│   │   └── AuthContext.tsx       # Authentication context (Supabase Auth)
│   ├── lib/
│   │   └── supabase.ts           # Supabase client + utilities
│   └── types/
│       └── index.ts              # TypeScript type definitions
├── public/
│   ├── manifest.json             # PWA manifest
│   ├── sw.js                     # Service worker
│   └── icons/                    # App icons
├── .env.local.example            # Example environment variables
├── plan.md                       # Detailed project blueprint
└── README.md                     # This file
```

## Usage

### Employee Workflow

1. **Sign Up/Login**
   - Click "Create Account" to register with email and password
   - Or login with existing credentials
   - New users get "employee" role by default

2. **Add Service Records**
   - Click "Add Record" tab
   - Fill in service details:
     - Customer name and phone
     - Service type (6 options)
     - Service date
     - Cost paid (optional, in USD)
     - Status (Completed/Pending)
     - Notes (optional)
   - Click "Save Record"

3. **View Your Records**
   - Click "My Records" tab
   - See all your service history
   - View costs, dates, and customer info

4. **Password Reset**
   - Click "Forgot Password?" on login screen
   - Enter your email
   - Check email for reset link
   - Click link and enter new password

### Admin Workflow

1. **Login as Admin**
   - Use your admin email/password
   - Admin role must be assigned in Supabase

2. **Dashboard Overview**
   - View 6 statistics cards:
     - Total Records
     - Completed Jobs
     - Pending Jobs
     - Active Employees
     - **Total Revenue** (from completed jobs)
     - **Average Cost per Job**

3. **Filter Records**
   - Filter by employee name
   - Filter by service type (all 6 types)
   - Filter by status

4. **Manage Records**
   - View all employee names in records table
   - See cost paid for each job
   - **Delete records** with confirmation dialog
   - Edit records (coming soon)

5. **Track Revenue**
   - Monitor total revenue from all completed jobs
   - View average cost per job
   - Filter by employee to see individual performance

## Database Schema

The application uses Supabase Authentication with two main tables:

### user_profiles Table
```sql
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'employee' CHECK (role IN ('employee', 'admin')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Automatic Profile Creation**: When a user signs up via Supabase Auth, a trigger automatically creates their profile in `user_profiles`.

### service_records Table
```sql
CREATE TABLE service_records (
    id BIGSERIAL PRIMARY KEY,
    employee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    service_type TEXT NOT NULL CHECK (service_type IN (
        'Installation', 'Repair', 'Maintenance',
        'Add WiFi Plan', 'Upgrade Plan', 'Cancel Service'
    )),
    date DATE NOT NULL,
    cost_paid DECIMAL(10,2), -- Optional cost in USD
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Completed', 'Pending')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Row Level Security (RLS) Policies

**Employees can:**
- Insert their own records
- View their own records
- Update their own records

**Admins can:**
- View all records
- Update all records
- Delete all records

RLS policies automatically enforce these permissions based on the user's role in `user_profiles`.

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Configure Supabase redirect URLs:
   - Go to Supabase Dashboard > Authentication > URL Configuration
   - Add your Vercel domain to "Site URL" and "Redirect URLs"
   - Example: `https://your-app.vercel.app`
5. Deploy!

### Email Configuration for Production

For password reset emails to work in production:
1. Go to Supabase Dashboard > Project Settings > Auth
2. Configure "Site URL" to your production URL
3. Add production URL to "Redirect URLs"
4. Optionally configure custom SMTP for branded emails

## PWA Features

- **Offline Support**: Works without internet using cached data
- **Installable**: Can be installed as standalone app
- **Responsive**: Mobile-first design
- **Fast**: Optimized with Next.js 15

## Security Features

**Current Implementation (v2.0):**
- ✅ Supabase Authentication (email/password)
- ✅ Password reset via email
- ✅ Row Level Security (RLS) policies
- ✅ Role-based access control
- ✅ Session management with auto-refresh
- ✅ Secure password requirements (min 6 characters)
- ✅ Auth state persistence in localStorage

**Best Practices:**
- All passwords are hashed by Supabase
- RLS policies prevent unauthorized data access
- Environment variables for sensitive credentials
- HTTPS required in production

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Code Style

- TypeScript for type safety
- React functional components with hooks
- Tailwind CSS for styling
- 3-color scheme: Black (#000000), White (#FFFFFF), Blue (#2563eb)

## Troubleshooting

### "Error fetching user profile" on Login

**Cause**: Database schema not set up correctly.

**Solution**:
1. Go to Supabase SQL Editor
2. Run the entire `database/schema_v2_auth.sql` script
3. Verify tables exist: `user_profiles` and `service_records`
4. Check that the trigger `on_auth_user_created` exists
5. Try signing up a new user (trigger will create profile automatically)

### Email Authentication Not Working

1. Verify email provider is enabled in Supabase Dashboard > Authentication > Providers
2. For development, disable email confirmations: Authentication > Settings
3. Check spam folder for reset emails
4. Verify redirect URLs are configured correctly

### RLS Policy Errors

1. Make sure you ran the complete `schema_v2_auth.sql` script
2. Check RLS is enabled on both tables
3. Verify policies exist in Supabase Dashboard > Authentication > Policies
4. Make sure user has a profile in `user_profiles` table

### Admin Features Not Showing

1. Go to Supabase Dashboard > Table Editor > user_profiles
2. Find your user record
3. Change `role` from `'employee'` to `'admin'`
4. Sign out and sign back in
5. Admin features should now be visible

### Environment Variable Issues

1. Make sure `.env.local` exists with correct variables
2. Restart dev server after adding variables: `npm run dev`
3. Variable names must start with `NEXT_PUBLIC_`
4. Never commit `.env.local` to git

### Build Errors

1. Clear `.next` folder: `rm -rf .next`
2. Clear node_modules: `rm -rf node_modules && npm install`
3. Check TypeScript errors: `npm run build`

## Roadmap

### Upcoming Features (v2.1)
- [ ] Edit record modal with inline form
- [ ] Export records to CSV/Excel
- [ ] Date range filtering
- [ ] Search functionality
- [ ] Employee performance reports
- [ ] Revenue charts and analytics
- [ ] Multi-currency support
- [ ] Custom service types

### Future Enhancements (v3.0)
- [ ] OAuth providers (Google, Microsoft)
- [ ] Two-factor authentication
- [ ] Real-time notifications
- [ ] Mobile apps (React Native)
- [ ] API for third-party integrations
- [ ] Advanced analytics dashboard
- [ ] Automated backup system

## Contributing

This is a private project for SkyNet Wifi Services, Bhusawal. For feature requests or bug reports, please contact the project maintainer.

## License

Private - For internal use only by SkyNet Wifi Services, Bhusawal.

## Support

For questions or issues:
1. Check this README thoroughly
2. Review `plan.md` for detailed project architecture
3. Check Supabase dashboard for database/auth issues
4. Contact the development team

## Credits

Built with ❤️ for SkyNet Wifi Services, Bhusawal

- **Framework**: Next.js 15 by Vercel
- **Backend**: Supabase
- **UI**: Tailwind CSS v4
- **Icons**: Unicode emojis
