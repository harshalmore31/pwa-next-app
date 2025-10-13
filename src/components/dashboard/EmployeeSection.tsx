'use client'

// ============================================
// EmployeeSection Component - Enhanced v2
// ============================================
// Employee dashboard with auth integration and cost tracking

import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { supabase, handleSupabaseError, parseCurrency } from '@/lib/supabase'
import { RecordsTable } from '@/components/shared/RecordsTable'
import type { ServiceRecord, ServiceRecordFormData, AlertMessage, ServiceType } from '@/types'

type TabType = 'addRecord' | 'myRecords'

const SERVICE_TYPES: ServiceType[] = [
  'Installation',
  'Repair',
  'Maintenance',
  'Add WiFi Plan',
  'Upgrade Plan',
  'Cancel Service'
]

export function EmployeeSection() {
  const { user, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState<TabType>('addRecord')
  const [records, setRecords] = useState<ServiceRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState<AlertMessage | null>(null)

  // Form state with cost_paid
  const [formData, setFormData] = useState<ServiceRecordFormData>({
    customer_name: '',
    customer_phone: '',
    service_type: 'Installation',
    date: '',
    cost_paid: '',
    notes: '',
    status: 'Completed',
  })

  // Set default date on client side only (avoid hydration mismatch)
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      date: new Date().toISOString().split('T')[0]
    }))
  }, [])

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
      if (!user) return

      const { data, error } = await supabase
        .from('service_records')
        .select('*')
        .eq('employee_id', user.id)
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
      if (!user) {
        throw new Error('User not authenticated')
      }

      const costValue = formData.cost_paid ? parseCurrency(formData.cost_paid) : null

      console.log('📝 Attempting to insert record:', {
        employee_id: user.id,
        customer_name: formData.customer_name,
        service_type: formData.service_type,
        date: formData.date,
        cost_paid: costValue,
      })

      const { data, error } = await supabase
        .from('service_records')
        .insert({
          employee_id: user.id,
          customer_name: formData.customer_name,
          customer_phone: formData.customer_phone,
          service_type: formData.service_type,
          date: formData.date,
          cost_paid: costValue,
          notes: formData.notes || null,
          status: formData.status,
        })
        .select()

      if (error) {
        console.error('❌ Insert failed:', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint,
        })
        throw error
      }

      console.log('✅ Record inserted successfully:', data)

      setAlert({
        message: 'Record added successfully!',
        type: 'success'
      })

      // Reset form
      setFormData({
        customer_name: '',
        customer_phone: '',
        service_type: 'Installation',
        date: new Date().toISOString().split('T')[0], // OK here since it's client-side only
        cost_paid: '',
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
        <div className="text-blue-600 text-xl font-semibold">
          Welcome, <span className="font-bold">{user?.profile?.full_name || user?.email}</span>
        </div>
        <button
          onClick={() => signOut()}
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
              ? 'text-blue-600 border-blue-600'
              : 'text-gray-600 border-transparent hover:text-blue-600'
            }`}
        >
          ➕ Add Record
        </button>
        <button
          onClick={() => setActiveTab('myRecords')}
          className={`px-6 py-3 font-semibold text-base transition-all border-b-3
                   ${activeTab === 'myRecords'
              ? 'text-blue-600 border-blue-600'
              : 'text-gray-600 border-transparent hover:text-blue-600'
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
                  : alert.type === 'error'
                    ? 'bg-red-100 text-red-800 border border-red-200'
                    : 'bg-blue-100 text-blue-800 border border-blue-200'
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
                           focus:outline-none focus:border-blue-600"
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
                           focus:outline-none focus:border-blue-600"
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
                           focus:outline-none focus:border-blue-600"
                  required
                >
                  {SERVICE_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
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
                           focus:outline-none focus:border-blue-600"
                  required
                />
              </div>

              <div>
                <label htmlFor="cost_paid" className="block text-gray-700 font-semibold mb-2">
                  Cost Paid ($)
                </label>
                <input
                  type="text"
                  id="cost_paid"
                  name="cost_paid"
                  value={formData.cost_paid}
                  onChange={handleInputChange}
                  placeholder="0.00"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                           focus:outline-none focus:border-blue-600"
                />
                <p className="mt-1 text-xs text-gray-500">Optional - Leave blank if not applicable</p>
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
                           focus:outline-none focus:border-blue-600"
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
                         focus:outline-none focus:border-blue-600 resize-vertical"
                placeholder="Describe the work done, issues found, etc."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold
                       hover:bg-blue-700 transition-colors disabled:bg-gray-400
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
            <div className="text-center py-12 text-blue-600">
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
