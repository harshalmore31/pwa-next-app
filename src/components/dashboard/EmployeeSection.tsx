'use client'

// ============================================
// EmployeeSection Component
// ============================================
// Employee dashboard with Add Record and My Records tabs

import { useState, useEffect } from 'react'
import { useUser } from '@/context/UserContext'
import { supabase, handleSupabaseError } from '@/lib/supabase'
import { RecordsTable } from '@/components/shared/RecordsTable'
import type { ServiceRecord, ServiceRecordFormData, AlertMessage } from '@/types'

type TabType = 'addRecord' | 'myRecords'

export function EmployeeSection() {
  const { user, logout } = useUser()
  const [activeTab, setActiveTab] = useState<TabType>('addRecord')
  const [records, setRecords] = useState<ServiceRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState<AlertMessage | null>(null)

  // Form state
  const [formData, setFormData] = useState<ServiceRecordFormData>({
    customer_name: '',
    customer_phone: '',
    service_type: 'Installation',
    date: new Date().toISOString().split('T')[0],
    notes: '',
    status: 'Completed',
  })

  // Load employee records when switching to My Records tab
  useEffect(() => {
    if (activeTab === 'myRecords') {
      loadEmployeeRecords()
    }
  }, [activeTab]) // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-dismiss alerts after 3 seconds
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => setAlert(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [alert])

  const loadEmployeeRecords = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('service_records')
        .select('*')
        .eq('employee_name', user.name)
        .order('created_at', { ascending: false })

      if (error) throw error
      setRecords((data || []) as ServiceRecord[])
    } catch (error) {
      console.error('Error loading records:', error)
      setAlert({
        message: 'Failed to load records: ' + handleSupabaseError(error),
        type: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setAlert(null)

    try {
      const { error } = await supabase
        .from('service_records')
        .insert({
          employee_name: user.name,
          customer_name: formData.customer_name,
          customer_phone: formData.customer_phone,
          service_type: formData.service_type,
          date: formData.date,
          notes: formData.notes || null,
          status: formData.status,
        })

      if (error) throw error

      setAlert({
        message: 'Record added successfully!',
        type: 'success'
      })

      // Reset form
      setFormData({
        customer_name: '',
        customer_phone: '',
        service_type: 'Installation',
        date: new Date().toISOString().split('T')[0],
        notes: '',
        status: 'Completed',
      })
    } catch (error) {
      console.error('Error adding record:', error)
      setAlert({
        message: 'Failed to add record: ' + handleSupabaseError(error),
        type: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  return (
    <div>
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 pb-6 border-b-2 border-gray-200">
        <div className="text-purple-600 text-xl font-semibold">
          Welcome, <span className="font-bold">{user.name}</span>
        </div>
        <button
          onClick={logout}
          className="px-6 py-2 bg-red-500 text-white rounded-lg font-semibold
                   hover:bg-red-600 transition-colors"
        >
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-3 mb-8 border-b-2 border-gray-200">
        <button
          onClick={() => setActiveTab('addRecord')}
          className={`px-6 py-3 font-semibold text-base transition-all border-b-3
                   ${activeTab === 'addRecord'
              ? 'text-purple-600 border-purple-600'
              : 'text-gray-600 border-transparent hover:text-purple-600'
            }`}
        >
          ➕ Add Record
        </button>
        <button
          onClick={() => setActiveTab('myRecords')}
          className={`px-6 py-3 font-semibold text-base transition-all border-b-3
                   ${activeTab === 'myRecords'
              ? 'text-purple-600 border-purple-600'
              : 'text-gray-600 border-transparent hover:text-purple-600'
            }`}
        >
          📋 My Records
        </button>
      </div>

      {/* Add Record Tab */}
      {activeTab === 'addRecord' && (
        <div className="bg-gray-50 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Add New Service Record
          </h2>

          {alert && (
            <div
              className={`mb-6 p-4 rounded-lg ${alert.type === 'success'
                  ? 'bg-green-100 text-green-800 border border-green-200'
                  : 'bg-red-100 text-red-800 border border-red-200'
                }`}
            >
              {alert.message}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label htmlFor="customer_name" className="block text-gray-700 font-semibold mb-2">
                  Customer Name *
                </label>
                <input
                  type="text"
                  id="customer_name"
                  name="customer_name"
                  value={formData.customer_name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                           focus:outline-none focus:border-purple-600"
                  required
                />
              </div>

              <div>
                <label htmlFor="customer_phone" className="block text-gray-700 font-semibold mb-2">
                  Customer Phone *
                </label>
                <input
                  type="tel"
                  id="customer_phone"
                  name="customer_phone"
                  value={formData.customer_phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                           focus:outline-none focus:border-purple-600"
                  required
                />
              </div>

              <div>
                <label htmlFor="service_type" className="block text-gray-700 font-semibold mb-2">
                  Service Type *
                </label>
                <select
                  id="service_type"
                  name="service_type"
                  value={formData.service_type}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                           focus:outline-none focus:border-purple-600"
                  required
                >
                  <option value="Installation">Installation</option>
                  <option value="Repair">Repair</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>

              <div>
                <label htmlFor="date" className="block text-gray-700 font-semibold mb-2">
                  Service Date *
                </label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                           focus:outline-none focus:border-purple-600"
                  required
                />
              </div>

              <div>
                <label htmlFor="status" className="block text-gray-700 font-semibold mb-2">
                  Status *
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                           focus:outline-none focus:border-purple-600"
                  required
                >
                  <option value="Completed">Completed</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>

            <div className="mb-6">
              <label htmlFor="notes" className="block text-gray-700 font-semibold mb-2">
                Notes / Work Details
              </label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                         focus:outline-none focus:border-purple-600 resize-vertical"
                placeholder="Describe the work done, issues found, etc."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-purple-600 text-white rounded-lg font-semibold
                       hover:bg-purple-700 transition-colors disabled:bg-gray-400
                       disabled:cursor-not-allowed"
            >
              {loading ? 'Saving...' : '💾 Save Record'}
            </button>
          </form>
        </div>
      )}

      {/* My Records Tab */}
      {activeTab === 'myRecords' && (
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            My Service Records
          </h2>
          {loading ? (
            <div className="text-center py-12 text-purple-600">
              Loading your records...
            </div>
          ) : (
            <RecordsTable records={records} showEmployee={false} />
          )}
        </div>
      )}
    </div>
  )
}
