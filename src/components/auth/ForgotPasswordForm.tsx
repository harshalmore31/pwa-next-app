'use client'

// ============================================
// Forgot Password Form Component
// ============================================

import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { isValidEmail } from '@/lib/supabase'
import type { AlertMessage } from '@/types'

interface ForgotPasswordFormProps {
  onSwitchToLogin: () => void
}

export function ForgotPasswordForm({ onSwitchToLogin }: ForgotPasswordFormProps) {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [alert, setAlert] = useState<AlertMessage | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAlert(null)
    setLoading(true)

    try {
      if (!email) {
        throw new Error('Please enter your email address')
      }

      if (!isValidEmail(email)) {
        throw new Error('Please enter a valid email address')
      }

      await resetPassword(email)

      setAlert({
        message: 'Password reset email sent! Check your inbox.',
        type: 'success'
      })

      // Clear email after success
      setEmail('')
    } catch (error) {
      setAlert({
        message: error instanceof Error ? error.message : 'Failed to send reset email',
        type: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          Reset Password
        </h2>
        <p className="text-gray-600">
          Enter your email to receive a password reset link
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
          <label htmlFor="email" className="block text-gray-700 font-semibold mb-2">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg
                     focus:outline-none focus:border-blue-600 transition-colors"
            required
            autoComplete="email"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold
                   hover:bg-blue-700 transition-colors disabled:bg-gray-400
                   disabled:cursor-not-allowed"
        >
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>

      <div className="mt-6 text-center">
        <button
          onClick={onSwitchToLogin}
          className="text-blue-600 hover:text-blue-700 font-semibold"
        >
          ← Back to Sign In
        </button>
      </div>
    </div>
  )
}
