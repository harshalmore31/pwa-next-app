'use client'

// ============================================
// Auth Section Component
// ============================================
// Manages authentication view switching

import { useState } from 'react'
import { LoginForm } from './LoginForm'
import { SignupForm } from './SignupForm'
import { ForgotPasswordForm } from './ForgotPasswordForm'
import type { AuthView } from '@/types'

export function AuthSection() {
  const [currentView, setCurrentView] = useState<AuthView>('login')

  return (
    <div className="animate-fadeIn">
      {currentView === 'login' && (
        <LoginForm
          onSwitchToSignup={() => setCurrentView('signup')}
          onSwitchToForgotPassword={() => setCurrentView('forgot-password')}
        />
      )}

      {currentView === 'signup' && (
        <SignupForm
          onSwitchToLogin={() => setCurrentView('login')}
        />
      )}

      {currentView === 'forgot-password' && (
        <ForgotPasswordForm
          onSwitchToLogin={() => setCurrentView('login')}
        />
      )}
    </div>
  )
}
