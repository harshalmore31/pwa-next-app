'use client'

// ============================================
// Main Dashboard Page - Enhanced v2
// ============================================
// Root page with Supabase authentication and role-based access

import { AuthProvider, useAuth } from '@/context/AuthContext'
import { AuthSection } from '@/components/auth/AuthSection'
import { EmployeeSection } from '@/components/dashboard/EmployeeSection'
import { AdminSection } from '@/components/dashboard/AdminSection'

function DashboardContent() {
  const { user, loading, signOut } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
        <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-12 text-center">
          <div className="mb-4">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
          <div className="text-blue-600 text-xl font-semibold mb-2">Loading...</div>
          <div className="text-gray-500 text-sm">Checking authentication status</div>
        </div>
      </div>
    )
  }

  // Not authenticated - show auth forms
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-gray-50">
        <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 w-full max-w-md p-6 sm:p-10 animate-fadeIn">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-black mb-2">
              📡 SkyNet Wifi Services
            </h1>
            <p className="text-gray-600 text-sm font-medium">
              Bhusawal
            </p>
          </div>

          <AuthSection />
        </div>
      </div>
    )
  }

  // Authenticated but no profile - show error
  if (user && !user.profile) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
        <div className="bg-white rounded-2xl shadow-lg border-2 border-red-200 w-full max-w-md p-8 text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-black mb-4">Database Not Set Up</h2>
          <p className="text-gray-600 mb-6">
            Your account exists but the database schema is not configured correctly.
          </p>
          <div className="bg-gray-50 p-4 rounded-lg text-left text-sm mb-6">
            <p className="font-semibold mb-2">To fix this:</p>
            <ol className="list-decimal list-inside space-y-1 text-gray-700">
              <li>Go to Supabase Dashboard → SQL Editor</li>
              <li>Open <code className="bg-gray-200 px-1">database/schema_v3_fixed.sql</code></li>
              <li>Copy and paste the entire file</li>
              <li>Click &quot;Run&quot;</li>
              <li>Refresh this page</li>
            </ol>
          </div>
          <button
            onClick={() => signOut()}
            className="w-full py-3 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600"
          >
            Sign Out
          </button>
        </div>
      </div>
    )
  }

  // Authenticated - show dashboard based on role
  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8 bg-gray-50">
      <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 w-full max-w-7xl mx-auto p-6 sm:p-10 animate-fadeIn">
        {/* Header */}
        <div className="text-center mb-10 pb-6 border-b-2 border-gray-200">
          <h1 className="text-3xl sm:text-4xl font-bold text-black mb-2">
            📡 SkyNet Wifi Services
          </h1>
          <p className="text-gray-600 text-base font-medium">
            Bhusawal - Service Record Management
          </p>
        </div>

        {/* Role-based content */}
        {user.profile?.role === 'admin' ? <AdminSection /> : <EmployeeSection />}
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <AuthProvider>
      <DashboardContent />
    </AuthProvider>
  )
}
