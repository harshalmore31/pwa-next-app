'use client'

// ============================================
// AdminSection Component - Enhanced v2
// ============================================
// Admin dashboard with auth, employee management, and full CRUD capabilities

import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { supabase, handleSupabaseError, formatCurrency } from '@/lib/supabase'
import { StatsCard } from '@/components/shared/StatsCard'
import { RecordsTable } from '@/components/shared/RecordsTable'
import type { ServiceRecord, ServiceType, AlertMessage } from '@/types'

interface EmployeeInfo {
  id: string
  full_name: string
}

interface AdminStats {
  totalRecords: number
  completedRecords: number
  pendingRecords: number
  uniqueEmployees: number
  totalRevenue: number
  averageCost: number
}

interface AdminFilters {
  employeeId: string
  serviceType: ServiceType | ''
  status: 'Completed' | 'Pending' | ''
}

const SERVICE_TYPES: ServiceType[] = [
  'Installation',
  'Repair',
  'Maintenance',
  'Add WiFi Plan',
  'Upgrade Plan',
  'Cancel Service'
]

export function AdminSection() {
  const { user, signOut } = useAuth()
  const [records, setRecords] = useState<ServiceRecord[]>([])
  const [stats, setStats] = useState<AdminStats>({
    totalRecords: 0,
    completedRecords: 0,
    pendingRecords: 0,
    uniqueEmployees: 0,
    totalRevenue: 0,
    averageCost: 0,
  })
  const [employees, setEmployees] = useState<EmployeeInfo[]>([])
  const [filters, setFilters] = useState<AdminFilters>({
    employeeId: '',
    serviceType: '',
    status: '',
  })
  const [loading, setLoading] = useState(true)
  const [alert, setAlert] = useState<AlertMessage | null>(null)

  // Auto-dismiss alerts after 5 seconds
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [alert])

  // Load data on mount
  useEffect(() => {
    loadAdminDashboard()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Reload records when filters change
  useEffect(() => {
    loadRecords()
  }, [filters]) // eslint-disable-line react-hooks/exhaustive-deps

  const loadAdminDashboard = async () => {
    setLoading(true)
    try {
      await Promise.all([
        loadEmployees(),
        loadRecords()
      ])
      await loadStats() // Load stats after records are loaded
    } catch (error) {
      console.error('Error loading admin dashboard:', error)
      setAlert({
        message: 'Failed to load dashboard data',
        type: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const { data, error } = await supabase
        .from('service_records')
        .select('employee_id, status, cost_paid')

      if (error) throw error

      const records = (data || []) as Pick<ServiceRecord, 'employee_id' | 'status' | 'cost_paid'>[]
      const totalRecords = records.length
      const completedRecords = records.filter(r => r.status === 'Completed').length
      const pendingRecords = records.filter(r => r.status === 'Pending').length
      const uniqueEmployees = new Set(records.map(r => r.employee_id)).size

      // Calculate revenue from completed records with cost_paid
      const completedWithCost = records.filter(r =>
        r.status === 'Completed' && r.cost_paid !== null && r.cost_paid !== undefined
      )
      const totalRevenue = completedWithCost.reduce((sum, r) => sum + (r.cost_paid || 0), 0)
      const averageCost = completedWithCost.length > 0
        ? totalRevenue / completedWithCost.length
        : 0

      setStats({
        totalRecords,
        completedRecords,
        pendingRecords,
        uniqueEmployees,
        totalRevenue,
        averageCost,
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    }
  }

  const loadEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('id, full_name')
        .eq('role', 'employee')
        .order('full_name', { ascending: true })

      if (error) throw error
      setEmployees((data || []) as EmployeeInfo[])
    } catch (error) {
      console.error('Error loading employees:', error)
    }
  }

  const loadRecords = async () => {
    try {
      // First, get all service records with filters
      let query = supabase
        .from('service_records')
        .select('*')

      // Apply filters
      if (filters.employeeId) {
        query = query.eq('employee_id', filters.employeeId)
      }
      if (filters.serviceType) {
        query = query.eq('service_type', filters.serviceType)
      }
      if (filters.status) {
        query = query.eq('status', filters.status)
      }

      query = query.order('created_at', { ascending: false })

      const { data: recordsData, error: recordsError } = await query

      if (recordsError) throw recordsError

      // Get all employee profiles to join names
      const { data: profilesData, error: profilesError } = await supabase
        .from('user_profiles')
        .select('id, full_name')

      if (profilesError) throw profilesError

      // Create a map of employee_id -> full_name
      const employeeMap = new Map(
        (profilesData || []).map((p: { id: string; full_name: string }) => [p.id, p.full_name])
      )

      // Merge employee names into records
      const recordsWithNames = (recordsData || []).map((record: ServiceRecord) => ({
        ...record,
        employee_name: employeeMap.get(record.employee_id) || 'Unknown Employee'
      }))

      setRecords(recordsWithNames as ServiceRecord[])
    } catch (error) {
      console.error('Error loading records:', error)
      setAlert({
        message: 'Failed to load records',
        type: 'error'
      })
    }
  }

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target
    setFilters(prev => ({ ...prev, [name]: value }))
  }

  const handleDeleteRecord = async (recordId: number) => {
    if (!confirm('Are you sure you want to delete this record? This action cannot be undone.')) {
      return
    }

    try {
      const { error } = await supabase
        .from('service_records')
        .delete()
        .eq('id', recordId)

      if (error) throw error

      setAlert({
        message: 'Record deleted successfully',
        type: 'success'
      })

      // Reload data
      await loadRecords()
      await loadStats()
    } catch (error) {
      console.error('Error deleting record:', error)
      setAlert({
        message: 'Failed to delete record: ' + handleSupabaseError(error),
        type: 'error'
      })
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleEditRecord = async (recordId: number) => {
    // For now, just show an alert - can be expanded to a modal/form later
    setAlert({
      message: 'Edit functionality will open a modal - coming soon!',
      type: 'info'
    })
    // TODO: Implement edit modal with form to update record
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="text-blue-600 text-xl">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div>
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 pb-6 border-b-2 border-gray-200">
        <div className="text-blue-600 text-xl font-semibold">
          Admin Panel - <span className="font-bold">{user?.profile?.full_name || user?.email}</span>
        </div>
        <button
          onClick={() => signOut()}
          className="px-6 py-2 bg-red-500 text-white rounded-lg font-semibold
                   hover:bg-red-600 transition-colors"
        >
          Logout
        </button>
      </div>

      {/* Alert Messages */}
      {alert && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            alert.type === 'success'
              ? 'bg-green-100 text-green-800 border border-green-200'
              : alert.type === 'error'
                ? 'bg-red-100 text-red-800 border border-red-200'
                : 'bg-blue-100 text-blue-800 border border-blue-200'
          }`}
        >
          {alert.message}
        </div>
      )}

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <StatsCard value={stats.totalRecords} label="Total Records" />
        <StatsCard value={stats.completedRecords} label="Completed" />
        <StatsCard value={stats.pendingRecords} label="Pending" />
        <StatsCard value={stats.uniqueEmployees} label="Active Employees" />
        <StatsCard value={formatCurrency(stats.totalRevenue)} label="Total Revenue" />
        <StatsCard value={formatCurrency(stats.averageCost)} label="Avg. Cost per Job" />
      </div>

      {/* Filter Section */}
      <div className="bg-gray-50 rounded-2xl p-6 mb-8">
        <h3 className="text-lg font-bold text-gray-800 mb-4">🔍 Filter Records</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="employeeId" className="block text-gray-700 font-semibold mb-2">
              Filter by Employee
            </label>
            <select
              id="employeeId"
              name="employeeId"
              value={filters.employeeId}
              onChange={handleFilterChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                       focus:outline-none focus:border-blue-600"
            >
              <option value="">All Employees</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.full_name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="serviceType" className="block text-gray-700 font-semibold mb-2">
              Filter by Service Type
            </label>
            <select
              id="serviceType"
              name="serviceType"
              value={filters.serviceType}
              onChange={handleFilterChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                       focus:outline-none focus:border-blue-600"
            >
              <option value="">All Types</option>
              {SERVICE_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="status" className="block text-gray-700 font-semibold mb-2">
              Filter by Status
            </label>
            <select
              id="status"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                       focus:outline-none focus:border-blue-600"
            >
              <option value="">All Status</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>
      </div>

      {/* Records Table */}
      <RecordsTable
        records={records}
        showEmployee={true}
        isAdmin={true}
        onDelete={handleDeleteRecord}
        onEdit={handleEditRecord}
      />
    </div>
  )
}
