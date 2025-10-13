// ============================================
// RecordsTable Component
// ============================================
// Displays service records in a responsive table format

import type { ServiceRecord } from '@/types'
import { StatusBadge } from './StatusBadge'
import { formatDateForDisplay } from '@/lib/supabase'

interface RecordsTableProps {
  records: ServiceRecord[]
  showEmployee?: boolean // Show employee column (for admin view)
}

export function RecordsTable({ records, showEmployee = false }: RecordsTableProps) {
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
          <thead className="bg-purple-600">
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
