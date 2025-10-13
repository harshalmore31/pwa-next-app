// ============================================
// StatsCard Component
// ============================================
// Displays a statistic with a gradient background

interface StatsCardProps {
  value: number
  label: string
}

export function StatsCard({ value, label }: StatsCardProps) {
  return (
    <div className="bg-gradient-to-br from-purple-500 to-purple-700 rounded-2xl p-6 text-white shadow-lg">
      <h3 className="text-4xl font-bold mb-2">{value}</h3>
      <p className="text-purple-100 text-base opacity-90">{label}</p>
    </div>
  )
}
