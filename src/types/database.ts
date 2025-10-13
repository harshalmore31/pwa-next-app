// ============================================
// Database Type Definitions for Supabase
// ============================================
// This file defines the database schema types for TypeScript

export interface Database {
  public: {
    Tables: {
      service_records: {
        Row: {
          id: number
          employee_name: string
          customer_name: string
          customer_phone: string
          service_type: 'Installation' | 'Repair' | 'Maintenance'
          date: string
          notes: string | null
          status: 'Completed' | 'Pending'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: never
          employee_name: string
          customer_name: string
          customer_phone: string
          service_type: 'Installation' | 'Repair' | 'Maintenance'
          date: string
          notes?: string | null
          status?: 'Completed' | 'Pending'
          created_at?: never
          updated_at?: never
        }
        Update: {
          employee_name?: string
          customer_name?: string
          customer_phone?: string
          service_type?: 'Installation' | 'Repair' | 'Maintenance'
          date?: string
          notes?: string | null
          status?: 'Completed' | 'Pending'
        }
      }
    }
  }
}
