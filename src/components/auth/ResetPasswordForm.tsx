'use client'

// ============================================
// Reset Password Form Component
// ============================================
// Used after clicking reset link from email

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { validatePassword } from '@/lib/supabase'
import type { ResetPasswordFormData, AlertMessage } from '@/types'

export function ResetPasswordForm() {
  const { updatePassword } = useAuth()
  const router = useRouter()
  const [formData, setFormData] = useState<ResetPasswordFormData>({
    newPassword: '',
    confirmPassword: '',
  })
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState<AlertMessage | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAlert(null)
    setLoading(true)

    try {
      if (!formData.newPassword || !formData.confirmPassword) {
        throw new Error('Please fill in all fields')
      }

      const passwordValidation = validatePassword(formData.newPassword)
      if (!passwordValidation.valid) {
        throw new Error(passwordValidation.message)
      }

      if (formData.newPassword !== formData.confirmPassword) {
        throw new Error('Passwords do not match')
      }

      await updatePassword(formData.newPassword)

      setAlert({
        message: 'Password updated successfully! Redirecting...',
        type: 'success'
      })

      // Redirect to home after success
      setTimeout(() => {
        router.push('/')
      }, 2000)
    } catch (error) {
      setAlert({
        message: error instanceof Error ? error.message : 'Failed to update password',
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
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-black mb-2">
            Set New Password
          </h2>
          <p className="text-gray-600">
            Choose a strong password for your account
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
            <label htmlFor="newPassword" className="block text-gray-700 font-semibold mb-2">
              New Password
            </label>
            <input
              type="password"
              id="newPassword"
              name="newPassword"
              value={formData.newPassword}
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
              Confirm New Password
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
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  )
}
