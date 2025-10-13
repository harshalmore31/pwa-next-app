// ============================================
// StatsCard Component
// ============================================
// Displays a statistic with a gradient background

interface StatsCardProps {
  value: number | string
  label: string
}

export function StatsCard({ value, label }: StatsCardProps) {
  return (
    <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl p-6 text-white shadow-lg">
      <h3 className="text-4xl font-bold mb-2">{value}</h3>
      <p className="text-blue-100 text-base opacity-90">{label}</p>
    </div>
  )
}
