// ============================================
// Type Definitions for WiFi Service Dashboard
// ============================================

/**
 * User role types
 */
export type UserRole = 'employee' | 'admin' | null

/**
 * Service status types
 */
export type ServiceStatus = 'Completed' | 'Pending'

/**
 * Service type options
 */
export type ServiceType = 'Installation' | 'Repair' | 'Maintenance'

/**
 * User information
 */
export interface User {
  name: string
  role: UserRole
}

/**
 * Service record structure (matches database schema)
 */
export interface ServiceRecord {
  id: number
  employee_name: string
  customer_name: string
  customer_phone: string
  service_type: ServiceType
  date: string // ISO date string
  notes: string | null
  status: ServiceStatus
  created_at: string // ISO timestamp
  updated_at: string // ISO timestamp
}

/**
 * Form data for creating a new service record
 */
export interface ServiceRecordFormData {
  customer_name: string
  customer_phone: string
  service_type: ServiceType
  date: string
  notes: string
  status: ServiceStatus
}

/**
 * Filter options for admin dashboard
 */
export interface RecordFilters {
  employee?: string
  serviceType?: ServiceType | ''
  status?: ServiceStatus | ''
}

/**
 * Statistics data for admin dashboard
 */
export interface DashboardStats {
  totalRecords: number
  completedRecords: number
  pendingRecords: number
  uniqueEmployees: number
}

/**
 * Alert message type
 */
export interface AlertMessage {
  message: string
  type: 'success' | 'error'
}
