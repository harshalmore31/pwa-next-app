// ============================================
// Supabase Client Configuration - Version 2.0
// With Authentication Support
// ============================================
import { createClient } from '@supabase/supabase-js'
import type { UserProfile } from '@/types'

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
 * Supabase client instance with auth enabled
 *
 * This client is configured with authentication support and session persistence.
 * RLS policies in the database control access based on authenticated user.
 *
 * @see database/schema_v2_auth.sql for RLS policy configuration
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true, // Keep user logged in
    autoRefreshToken: true, // Auto-refresh auth token
    detectSessionInUrl: true, // Handle auth redirects (for password reset)
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
  },
  global: {
    headers: {
      'x-application-name': 'wifi-service-dashboard-v2',
    },
  },
})

// ============================================
// Auth Utility Functions
// ============================================

/**
 * Get current user profile from database
 */
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('\n❌ ERROR FETCHING USER PROFILE:')
      console.error('Error Code:', error.code)
      console.error('Error Message:', error.message)
      console.error('Error Details:', error.details)
      console.error('Error Hint:', error.hint)

      // Provide helpful error messages based on error code
      if (error.code === '42P01') {
        console.error('\n🚨 TABLE user_profiles DOES NOT EXIST!')
        console.error('\n📋 TO FIX THIS ERROR:')
        console.error('1. Go to your Supabase Dashboard: https://supabase.com/dashboard')
        console.error('2. Select your project')
        console.error('3. Go to SQL Editor')
        console.error('4. Copy and paste the ENTIRE contents of database/schema_v2_auth.sql')
        console.error('5. Click "Run" to execute the script')
        console.error('6. Refresh this page\n')
      } else if (error.code === 'PGRST116') {
        console.error('\n🚨 USER PROFILE NOT FOUND IN DATABASE!')
        console.error('\n📋 TO FIX THIS ERROR:')
        console.error('1. Make sure you ran database/schema_v2_auth.sql')
        console.error('2. Sign out and sign up again (trigger will create profile)')
        console.error('3. Or manually insert profile in Supabase Table Editor\n')
      }

      return null
    }

    return data as UserProfile
  } catch (error) {
    console.error('Error in getUserProfile:', error)
    return null
  }
}

/**
 * Check if current user is admin
 */
export async function isAdmin(): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return false

    const profile = await getUserProfile(user.id)
    return profile?.role === 'admin'
  } catch (error) {
    console.error('Error checking admin status:', error)
    return false
  }
}

/**
 * Get current authenticated user
 */
export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

/**
 * Get current session
 */
export async function getCurrentSession() {
  const { data: { session } } = await supabase.auth.getSession()
  return session
}

// ============================================
// Date Formatting Helpers
// ============================================

/**
 * Format date for database insertion (YYYY-MM-DD)
 */
export function formatDateForDB(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toISOString().split('T')[0]
}

/**
 * Format date for display
 */
export function formatDateForDisplay(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

// ============================================
// Currency Formatting
// ============================================

/**
 * Format currency for display
 */
export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '-'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

/**
 * Parse currency string to number
 */
export function parseCurrency(value: string): number {
  const cleaned = value.replace(/[^0-9.]/g, '')
  const parsed = parseFloat(cleaned)
  return isNaN(parsed) ? 0 : parsed
}

// ============================================
// Error Handling
// ============================================

/**
 * Handle Supabase errors with user-friendly messages
 */
export function handleSupabaseError(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const message = String(error.message)

    // Provide more helpful messages for common errors
    if (message.includes('Invalid login credentials')) {
      return 'Invalid email or password. Please try again.'
    }
    if (message.includes('Email not confirmed')) {
      return 'Please confirm your email address before logging in.'
    }
    if (message.includes('User already registered')) {
      return 'An account with this email already exists.'
    }
    if (message.includes('Password should be at least')) {
      return 'Password must be at least 6 characters long.'
    }

    return message
  }
  return 'An unexpected error occurred. Please try again.'
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): {
  valid: boolean
  message: string
} {
  if (password.length < 6) {
    return { valid: false, message: 'Password must be at least 6 characters long' }
  }
  if (password.length > 72) {
    return { valid: false, message: 'Password must be less than 72 characters' }
  }
  return { valid: true, message: 'Password is valid' }
}
