'use client'

// ============================================
// AdminSection Component
// ============================================
// Admin dashboard with statistics and filtering capabilities

import { useState, useEffect, useCallback } from 'react'
import { useUser } from '@/context/UserContext'
import { supabase } from '@/lib/supabase'
import { StatsCard } from '@/components/shared/StatsCard'
import { RecordsTable } from '@/components/shared/RecordsTable'
import type { ServiceRecord, DashboardStats, RecordFilters } from '@/types'

export function AdminSection() {
  const { user, logout } = useUser()
  const [records, setRecords] = useState<ServiceRecord[]>([])
  const [stats, setStats] = useState<DashboardStats>({
    totalRecords: 0,
    completedRecords: 0,
    pendingRecords: 0,
    uniqueEmployees: 0,
  })
  const [employees, setEmployees] = useState<string[]>([])
  const [filters, setFilters] = useState<RecordFilters>({
    employee: '',
    serviceType: '',
    status: '',
  })
  const [loading, setLoading] = useState(true)

  // Make loadRecords stable with useCallback
  const loadRecordsMemo = useCallback(() => {
    loadRecords()
  }, [filters])

  // Load data on mount
  useEffect(() => {
    loadAdminDashboard()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Reload records when filters change
  useEffect(() => {
    loadRecordsMemo()
  }, [loadRecordsMemo])

  const loadAdminDashboard = async () => {
    setLoading(true)
    try {
      await Promise.all([
        loadStats(),
        loadEmployees(),
        loadRecords()
      ])
    } catch (error) {
      console.error('Error loading admin dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const { data, error } = await supabase
        .from('service_records')
        .select('*')

      if (error) throw error

      const records = (data || []) as ServiceRecord[]
      const totalRecords = records.length
      const completedRecords = records.filter(r => r.status === 'Completed').length
      const pendingRecords = records.filter(r => r.status === 'Pending').length
      const uniqueEmployees = new Set(records.map(r => r.employee_name)).size

      setStats({
        totalRecords,
        completedRecords,
        pendingRecords,
        uniqueEmployees,
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    }
  }

  const loadEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from('service_records')
        .select('employee_name')

      if (error) throw error

      const records = (data || []) as Pick<ServiceRecord, 'employee_name'>[]
      const uniqueEmployees = Array.from(
        new Set(records.map(r => r.employee_name))
      ).sort()

      setEmployees(uniqueEmployees)
    } catch (error) {
      console.error('Error loading employees:', error)
    }
  }

  const loadRecords = async () => {
    try {
      let query = supabase
        .from('service_records')
        .select('*')

      // Apply filters
      if (filters.employee) {
        query = query.eq('employee_name', filters.employee)
      }
      if (filters.serviceType) {
        query = query.eq('service_type', filters.serviceType)
      }
      if (filters.status) {
        query = query.eq('status', filters.status)
      }

      query = query.order('created_at', { ascending: false })

      const { data, error } = await query

      if (error) throw error
      setRecords((data || []) as ServiceRecord[])
    } catch (error) {
      console.error('Error loading records:', error)
    }
  }

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target
    setFilters(prev => ({ ...prev, [name]: value }))
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="text-purple-600 text-xl">Loading dashboard...</div>
      </div>
    )
  }

  return (
    <div>
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 pb-6 border-b-2 border-gray-200">
        <div className="text-purple-600 text-xl font-semibold">
          Admin Panel - <span className="font-bold">{user.name}</span>
        </div>
        <button
          onClick={logout}
          className="px-6 py-2 bg-red-500 text-white rounded-lg font-semibold
                   hover:bg-red-600 transition-colors"
        >
          Logout
        </button>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard value={stats.totalRecords} label="Total Records" />
        <StatsCard value={stats.completedRecords} label="Completed" />
        <StatsCard value={stats.pendingRecords} label="Pending" />
        <StatsCard value={stats.uniqueEmployees} label="Active Employees" />
      </div>

      {/* Filter Section */}
      <div className="bg-gray-50 rounded-2xl p-6 mb-8">
        <h3 className="text-lg font-bold text-gray-800 mb-4">🔍 Filter Records</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="employee" className="block text-gray-700 font-semibold mb-2">
              Filter by Employee
            </label>
            <select
              id="employee"
              name="employee"
              value={filters.employee}
              onChange={handleFilterChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                       focus:outline-none focus:border-purple-600"
            >
              <option value="">All Employees</option>
              {employees.map(emp => (
                <option key={emp} value={emp}>{emp}</option>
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
                       focus:outline-none focus:border-purple-600"
            >
              <option value="">All Types</option>
              <option value="Installation">Installation</option>
              <option value="Repair">Repair</option>
              <option value="Maintenance">Maintenance</option>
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
                       focus:outline-none focus:border-purple-600"
            >
              <option value="">All Status</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>
      </div>

      {/* Records Table */}
      <RecordsTable records={records} showEmployee={true} />
    </div>
  )
}
