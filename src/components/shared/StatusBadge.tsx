// ============================================
// StatusBadge Component
// ============================================
// Displays a colored badge for service status (Completed/Pending)

import type { ServiceStatus } from '@/types'

interface StatusBadgeProps {
  status: ServiceStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const isCompleted = status === 'Completed'

  return (
    <span
      className={`
        inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold
        ${isCompleted
          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100'
          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100'
        }
      `}
    >
      {status}
    </span>
  )
}
