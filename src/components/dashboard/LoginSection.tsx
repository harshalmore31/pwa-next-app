'use client'

// ============================================
// LoginSection Component
// ============================================
// Initial login screen with role selection

import { useState } from 'react'
import { useUser } from '@/context/UserContext'
import type { UserRole } from '@/types'

export function LoginSection() {
  const [name, setName] = useState('')
  const { login } = useUser()

  const handleLogin = (role: UserRole) => {
    if (!name.trim()) {
      alert('Please enter your name')
      return
    }
    login(name, role)
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="mb-8">
        <label
          htmlFor="employeeName"
          className="block text-gray-700 font-semibold mb-3 text-lg"
        >
          Enter Your Name
        </label>
        <input
          type="text"
          id="employeeName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your full name"
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-base
                   focus:outline-none focus:border-purple-600 transition-colors"
          required
        />
      </div>

      <h3 className="text-center text-gray-600 font-semibold text-lg mb-6">
        Select Your Role
      </h3>

      <div className="flex flex-col sm:flex-row gap-5">
        {/* Employee Role Button */}
        <button
          onClick={() => handleLogin('employee')}
          className="flex-1 p-8 border-3 border-purple-600 bg-white rounded-2xl
                   hover:bg-purple-600 hover:text-white transition-all duration-300
                   transform hover:-translate-y-2 hover:shadow-2xl
                   text-center group"
        >
          <div className="text-4xl mb-3">👨‍💼</div>
          <h3 className="text-xl font-bold mb-2 text-gray-800 group-hover:text-white">
            Employee
          </h3>
          <p className="text-gray-600 group-hover:text-white">
            Add & view your records
          </p>
        </button>

        {/* Admin Role Button */}
        <button
          onClick={() => handleLogin('admin')}
          className="flex-1 p-8 border-3 border-purple-600 bg-white rounded-2xl
                   hover:bg-purple-600 hover:text-white transition-all duration-300
                   transform hover:-translate-y-2 hover:shadow-2xl
                   text-center group"
        >
          <div className="text-4xl mb-3">👑</div>
          <h3 className="text-xl font-bold mb-2 text-gray-800 group-hover:text-white">
            Admin
          </h3>
          <p className="text-gray-600 group-hover:text-white">
            View all records
          </p>
        </button>
      </div>
    </div>
  )
}
