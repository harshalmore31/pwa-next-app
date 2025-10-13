# WiFi Service Dashboard

A Progressive Web App (PWA) for managing WiFi service employee records, built with Next.js 15, React 19, and Supabase.

## Features

### For Employees
- Add new service records (customer info, service type, date, notes, status)
- View personal service history
- Mobile-first responsive design
- Works offline with PWA capabilities

### For Admins
- View all service records across all employees
- Real-time statistics dashboard (total records, completed, pending, active employees)
- Filter by employee, service type, and status
- Comprehensive data view with timestamps

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS v4
- **Backend**: Supabase (PostgreSQL + REST API)
- **PWA**: Service Worker, Web Manifest, Offline Support
- **Styling**: Custom purple gradient theme (#667eea to #764ba2)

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

   a. Create a Supabase account at [https://supabase.com](https://supabase.com)

   b. Create a new project

   c. Go to SQL Editor and run the schema from `database/schema.sql`

   d. Go to Project Settings > API and copy:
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

## Project Structure

```
Skynet/
├── database/
│   └── schema.sql              # PostgreSQL database schema
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout with metadata
│   │   ├── page.tsx            # Main dashboard page
│   │   └── globals.css         # Global styles with purple theme
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── LoginSection.tsx      # Login screen with role selection
│   │   │   ├── EmployeeSection.tsx   # Employee dashboard
│   │   │   └── AdminSection.tsx      # Admin dashboard
│   │   ├── shared/
│   │   │   ├── StatusBadge.tsx       # Status indicator component
│   │   │   ├── StatsCard.tsx         # Statistics card component
│   │   │   └── RecordsTable.tsx      # Reusable table component
│   │   └── PWAManager.tsx      # PWA installation manager
│   ├── context/
│   │   └── UserContext.tsx     # User authentication state
│   ├── lib/
│   │   └── supabase.ts         # Supabase client configuration
│   └── types/
│       ├── index.ts            # TypeScript type definitions
│       └── database.ts         # Database type definitions
├── public/
│   ├── manifest.json           # PWA manifest
│   ├── sw.js                   # Service worker
│   └── icons/                  # App icons
├── .env.local.example          # Example environment variables
├── plan.md                     # Detailed project blueprint
└── README.md                   # This file
```

## Usage

### Employee Workflow

1. Enter your name on the login screen
2. Select "Employee" role
3. Click "Add Record" tab
4. Fill in the service details:
   - Customer name and phone
   - Service type (Installation/Repair/Maintenance)
   - Service date
   - Status (Completed/Pending)
   - Notes (optional)
5. Click "Save Record"
6. View your records in "My Records" tab

### Admin Workflow

1. Enter your name on the login screen
2. Select "Admin" role
3. View statistics dashboard (total records, completed, pending, active employees)
4. Use filters to narrow down records:
   - Filter by employee
   - Filter by service type
   - Filter by status
5. View comprehensive records table with all details

## Database Schema

The application uses a single `service_records` table with the following structure:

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

Indexes are created for optimal query performance on `employee_name`, `date`, `status`, and `created_at`.

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy!

### Deploy to Netlify

1. Build the application:
   ```bash
   npm run build
   ```
2. Deploy the `out` directory to Netlify
3. Configure environment variables in Netlify dashboard

## PWA Features

- **Offline Support**: Works without internet connection using cached data
- **Installable**: Can be installed as a standalone app on mobile and desktop
- **Responsive**: Mobile-first design with responsive breakpoints
- **Fast**: Optimized with Next.js 15 and server components

## Security Considerations

**Current Implementation (v1.0):**
- Basic name-based authentication (honor system)
- Public Supabase anon key with permissive RLS policies
- Suitable for internal team use

**For Production:**
Consider implementing:
- Proper user authentication (email/password or OAuth)
- Stricter Row Level Security policies
- User role management in database
- API rate limiting
- Input validation and sanitization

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
- ESLint for code quality

## Troubleshooting

### Environment Variable Issues

If you see "Missing Supabase environment variables" error:
1. Make sure `.env.local` exists and has the correct variables
2. Restart the development server after adding variables
3. Check that variable names start with `NEXT_PUBLIC_`

### Supabase Connection Issues

1. Verify your Supabase URL and anon key are correct
2. Check that Row Level Security policies are enabled
3. Make sure the `service_records` table exists
4. Check Supabase project status

### Build Errors

1. Clear `.next` folder: `rm -rf .next`
2. Clear node_modules: `rm -rf node_modules && npm install`
3. Check for TypeScript errors: `npm run build`

## Contributing

This is a project for a WiFi service company. For feature requests or bug reports, please contact the project maintainer.

## License

Private - For internal use only

## Support

For questions or issues, refer to the project documentation in `plan.md` or contact the development team.
