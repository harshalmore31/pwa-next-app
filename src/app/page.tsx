'use client'

// ============================================
// Main Dashboard Page
// ============================================
// Root page that conditionally renders Login, Employee, or Admin sections

import { UserProvider, useUser } from '@/context/UserContext'
import { LoginSection } from '@/components/dashboard/LoginSection'
import { EmployeeSection } from '@/components/dashboard/EmployeeSection'
import { AdminSection } from '@/components/dashboard/AdminSection'

function DashboardContent() {
  const { user } = useUser()

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-7xl p-6 sm:p-10 animate-fadeIn">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-bold text-purple-600 mb-3">
            📡 WiFi Service Dashboard
          </h1>
          <p className="text-gray-600 text-lg">
            Simple & Intuitive Record Management
          </p>
        </div>

        {/* Conditional Rendering based on user role */}
        {!user.role && <LoginSection />}
        {user.role === 'employee' && <EmployeeSection />}
        {user.role === 'admin' && <AdminSection />}
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <UserProvider>
      <DashboardContent />
    </UserProvider>
  )
}
