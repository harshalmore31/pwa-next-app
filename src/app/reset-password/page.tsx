'use client'

// ============================================
// Reset Password Page
// ============================================
// Page for users to set a new password after clicking the reset link from email

import { AuthProvider } from '@/context/AuthContext'
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm'

export default function ResetPasswordPage() {
  return (
    <AuthProvider>
      <ResetPasswordForm />
    </AuthProvider>
  )
}
