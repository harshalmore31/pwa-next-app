// ============================================
// Type Definitions for WiFi Service Dashboard
// Version 2.0 - With Supabase Auth
// ============================================

import type { User as SupabaseUser, Session } from '@supabase/supabase-js'

/**
 * User role types
 */
export type UserRole = 'employee' | 'admin'

/**
 * Service status types
 */
export type ServiceStatus = 'Completed' | 'Pending'

/**
 * Service type options (enhanced)
 */
export type ServiceType =
  | 'Installation'
  | 'Repair'
  | 'Maintenance'
  | 'Add WiFi Plan'
  | 'Upgrade Plan'
  | 'Cancel Service'

/**
 * User Profile (from database)
 */
export interface UserProfile {
  id: string // UUID from auth.users
  email: string
  full_name: string
  role: UserRole
  created_at: string
  updated_at: string
}

/**
 * Auth User (combines Supabase user with profile)
 */
export interface AuthUser {
  id: string
  email: string
  profile: UserProfile | null
}

/**
 * Service record structure (enhanced with auth)
 */
export interface ServiceRecord {
  id: number
  employee_id: string // UUID reference to auth.users
  employee_name?: string // Joined from user_profiles (for display)
  customer_name: string
  customer_phone: string
  service_type: ServiceType
  date: string // ISO date string
  cost_paid: number | null // Decimal for money
  notes: string | null
  status: ServiceStatus
  created_at: string // ISO timestamp
  updated_at: string // ISO timestamp
}

/**
 * Service record with employee details (from view)
 */
export interface ServiceRecordWithEmployee extends ServiceRecord {
  employee_name: string
  employee_email: string
}

/**
 * Form data for creating a new service record
 */
export interface ServiceRecordFormData {
  customer_name: string
  customer_phone: string
  service_type: ServiceType
  date: string
  cost_paid: string // String in form, converted to number
  notes: string
  status: ServiceStatus
}

/**
 * Filter options for admin dashboard
 */
export interface RecordFilters {
  employee?: string // UUID
  serviceType?: ServiceType | ''
  status?: ServiceStatus | ''
}

/**
 * Statistics data for admin dashboard (enhanced)
 */
export interface DashboardStats {
  totalRecords: number
  completedRecords: number
  pendingRecords: number
  uniqueEmployees: number
  totalRevenue: number // Sum of all cost_paid
  averageCost: number // Average cost per record
}

/**
 * Alert message type
 */
export interface AlertMessage {
  message: string
  type: 'success' | 'error' | 'info'
}

/**
 * Auth context state
 */
export interface AuthContextType {
  user: AuthUser | null
  session: Session | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, fullName: string) => Promise<void>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  updatePassword: (newPassword: string) => Promise<void>
  refreshProfile: () => Promise<void>
}

/**
 * Auth form states
 */
export type AuthView = 'login' | 'signup' | 'forgot-password' | 'reset-password'

/**
 * Login form data
 */
export interface LoginFormData {
  email: string
  password: string
}

/**
 * Signup form data
 */
export interface SignupFormData {
  email: string
  password: string
  confirmPassword: string
  fullName: string
}

/**
 * Reset password form data
 */
export interface ResetPasswordFormData {
  newPassword: string
  confirmPassword: string
}
