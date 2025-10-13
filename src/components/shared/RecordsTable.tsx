// ============================================
// RecordsTable Component - Enhanced v2
// ============================================
// Displays service records with cost tracking and admin actions

import type { ServiceRecord } from '@/types'
import { StatusBadge } from './StatusBadge'
import { formatDateForDisplay, formatCurrency } from '@/lib/supabase'

interface RecordsTableProps {
  records: ServiceRecord[]
  showEmployee?: boolean // Show employee column (for admin view)
  isAdmin?: boolean // Enable admin action buttons
  onDelete?: (recordId: number) => void // Delete callback
  onEdit?: (recordId: number) => void // Edit callback
}

export function RecordsTable({
  records,
  showEmployee = false,
  isAdmin = false,
  onDelete,
  onEdit
}: RecordsTableProps) {
  if (records.length === 0) {
    return (
      <div className="text-center py-16 px-4">
        <div className="text-gray-400 text-6xl mb-4">📭</div>
        <p className="text-xl text-gray-600 mb-2">No records found</p>
        <p className="text-gray-500">
          {showEmployee ? 'Try adjusting your filters' : 'Start by adding your first service record!'}
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-blue-600">
            <tr>
              {showEmployee && (
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-sm font-semibold text-white"
                >
                  Employee
                </th>
              )}
              <th
                scope="col"
                className="px-6 py-4 text-left text-sm font-semibold text-white"
              >
                Date
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-sm font-semibold text-white"
              >
                Customer
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-sm font-semibold text-white"
              >
                Phone
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-sm font-semibold text-white"
              >
                Service Type
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-sm font-semibold text-white"
              >
                Cost Paid
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-sm font-semibold text-white"
              >
                Status
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-sm font-semibold text-white"
              >
                Notes
              </th>
              {showEmployee && (
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-sm font-semibold text-white"
                >
                  Added On
                </th>
              )}
              {isAdmin && (
                <th
                  scope="col"
                  className="px-6 py-4 text-center text-sm font-semibold text-white"
                >
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {records.map((record) => (
              <tr
                key={record.id}
                className="hover:bg-gray-50 transition-colors duration-150"
              >
                {showEmployee && (
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {record.employee_name}
                    </div>
                  </td>
                )}
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {formatDateForDisplay(record.date)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {record.customer_name}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-600">
                    {record.customer_phone}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {record.service_type}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-semibold text-gray-900">
                    {formatCurrency(record.cost_paid)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={record.status} />
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-600 max-w-xs truncate">
                    {record.notes || '-'}
                  </div>
                </td>
                {showEmployee && (
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">
                      {formatDateForDisplay(record.created_at)}
                    </div>
                  </td>
                )}
                {isAdmin && (
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => onEdit?.(record.id)}
                        className="px-3 py-1 text-xs font-semibold text-blue-600 border border-blue-600
                                 rounded hover:bg-blue-50 transition-colors"
                        title="Edit record"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => onDelete?.(record.id)}
                        className="px-3 py-1 text-xs font-semibold text-red-600 border border-red-600
                                 rounded hover:bg-red-50 transition-colors"
                        title="Delete record"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
