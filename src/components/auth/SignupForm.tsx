'use client'

// ============================================
// Signup Form Component
// ============================================

import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { isValidEmail, validatePassword } from '@/lib/supabase'
import type { SignupFormData, AlertMessage } from '@/types'

interface SignupFormProps {
  onSwitchToLogin: () => void
}

export function SignupForm({ onSwitchToLogin }: SignupFormProps) {
  const { signUp } = useAuth()
  const [formData, setFormData] = useState<SignupFormData>({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
  })
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState<AlertMessage | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAlert(null)
    setLoading(true)

    try {
      // Validation
      if (!formData.email || !formData.password || !formData.confirmPassword || !formData.fullName) {
        throw new Error('Please fill in all fields')
      }

      if (!isValidEmail(formData.email)) {
        throw new Error('Please enter a valid email address')
      }

      if (formData.fullName.trim().length < 2) {
        throw new Error('Full name must be at least 2 characters')
      }

      const passwordValidation = validatePassword(formData.password)
      if (!passwordValidation.valid) {
        throw new Error(passwordValidation.message)
      }

      if (formData.password !== formData.confirmPassword) {
        throw new Error('Passwords do not match')
      }

      await signUp(formData.email, formData.password, formData.fullName)

      setAlert({
        message: 'Account created successfully! You can now sign in.',
        type: 'success'
      })

      // Clear form
      setTimeout(() => {
        onSwitchToLogin()
      }, 2000)
    } catch (error) {
      setAlert({
        message: error instanceof Error ? error.message : 'Signup failed',
        type: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          Create Account
        </h2>
        <p className="text-gray-600">
          Join the WiFi Service team
        </p>
      </div>

      {alert && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            alert.type === 'error'
              ? 'bg-red-100 text-red-800 border border-red-200'
              : 'bg-green-100 text-green-800 border border-green-200'
          }`}
        >
          {alert.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="fullName" className="block text-gray-700 font-semibold mb-2">
            Full Name
          </label>
          <input
            type="text"
            id="fullName"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="John Doe"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                     focus:outline-none focus:border-blue-600 transition-colors"
            required
            autoComplete="name"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-gray-700 font-semibold mb-2">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                     focus:outline-none focus:border-blue-600 transition-colors"
            required
            autoComplete="email"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-gray-700 font-semibold mb-2">
            Password
          </label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                     focus:outline-none focus:border-blue-600 transition-colors"
            required
            autoComplete="new-password"
          />
          <p className="mt-1 text-xs text-gray-500">
            Must be at least 6 characters
          </p>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-gray-700 font-semibold mb-2">
            Confirm Password
          </label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="••••••••"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                     focus:outline-none focus:border-blue-600 transition-colors"
            required
            autoComplete="new-password"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold
                   hover:bg-blue-700 transition-colors disabled:bg-gray-400
                   disabled:cursor-not-allowed"
        >
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-gray-600">
          Already have an account?{' '}
          <button
            onClick={onSwitchToLogin}
            className="text-blue-600 hover:text-blue-700 font-semibold"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  )
}
