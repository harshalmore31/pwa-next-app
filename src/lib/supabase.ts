// ============================================
// Supabase Client Configuration
// ============================================
import { createClient } from '@supabase/supabase-js'

// Supabase credentials from environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Validate environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please check your .env.local file and ensure ' +
    'NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.'
  )
}

/**
 * Supabase client instance
 *
 * This client is configured with the public (anon) key which has limited permissions
 * based on Row Level Security (RLS) policies defined in the database.
 *
 * @see database/schema.sql for RLS policy configuration
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false, // We're not using Supabase auth in v1.0
    autoRefreshToken: false,
  },
  global: {
    headers: {
      'x-application-name': 'wifi-service-dashboard',
    },
  },
})

/**
 * Helper function to format date for database insertion
 * Converts JavaScript Date to YYYY-MM-DD format
 */
export function formatDateForDB(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toISOString().split('T')[0]
}

/**
 * Helper function to format date for display
 * Converts ISO date string to readable format
 */
export function formatDateForDisplay(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

/**
 * Helper function to handle Supabase errors
 * Provides user-friendly error messages
 */
export function handleSupabaseError(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    return String(error.message)
  }
  return 'An unexpected error occurred. Please try again.'
}
