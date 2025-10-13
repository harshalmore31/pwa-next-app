'use client'

// ============================================
// Auth Context - Supabase Authentication
// ============================================
// Replaces the old UserContext with real Supabase auth

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import type { Session } from '@supabase/supabase-js'
import { supabase, getUserProfile, handleSupabaseError } from '@/lib/supabase'
import type { AuthContextType, AuthUser } from '@/types'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

/**
 * AuthProvider component
 * Manages authentication state and provides auth methods
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Initialize auth state on mount
  useEffect(() => {
    initializeAuth()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Set up auth state change listener
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔐 Auth state changed:', event, session ? 'Session exists' : 'No session')

        // Handle signed in state
        if (event === 'SIGNED_IN' && session?.user) {
          console.log('✅ User signed in:', session.user.email)
          await loadUserWithProfile(session.user.id, session.user.email || '')
          setSession(session)
          setLoading(false)
          return
        }

        // Handle signed up state (uses SIGNED_IN event)
        if (event === 'SIGNED_IN' && session?.user && !user) {
          console.log('✅ User signed up:', session.user.email)
          await loadUserWithProfile(session.user.id, session.user.email || '')
          setSession(session)
          setLoading(false)
          return
        }

        // Handle password recovery
        if (event === 'PASSWORD_RECOVERY') {
          console.log('🔑 Password recovery initiated')
          router.push('/reset-password')
          setLoading(false)
          return
        }

        // Handle signed out state
        if (event === 'SIGNED_OUT') {
          console.log('👋 User signed out (from auth state listener)')
          setUser(null)
          setSession(null)
          setLoading(false)
          // Don't redirect here - signOut() function handles it
          return
        }

        // Handle token refreshed
        if (event === 'TOKEN_REFRESHED' && session) {
          console.log('🔄 Token refreshed')
          setSession(session)
          return
        }

        // Handle user updated
        if (event === 'USER_UPDATED' && session?.user) {
          console.log('👤 User updated')
          await loadUserWithProfile(session.user.id, session.user.email || '')
          setSession(session)
          return
        }

        // Default handling - if we have a session, load profile
        if (session?.user) {
          await loadUserWithProfile(session.user.id, session.user.email || '')
          setSession(session)
        } else {
          setUser(null)
          setSession(null)
        }

        setLoading(false)
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * Initialize authentication state
   */
  async function initializeAuth() {
    // Safety timeout - ensure loading never gets stuck
    const timeoutId = setTimeout(() => {
      console.warn('⚠️ Auth initialization timeout - forcing loading to false')
      setLoading(false)
    }, 10000) // 10 second max

    try {
      console.log('🚀 Initializing auth...')

      // Check for auth callbacks in URL (email confirmation, password reset, etc.)
      const hashParams = new URLSearchParams(window.location.hash.substring(1))
      const accessToken = hashParams.get('access_token')
      const refreshToken = hashParams.get('refresh_token')
      const type = hashParams.get('type')

      if (accessToken && refreshToken) {
        console.log('🔗 Auth callback detected, type:', type)

        // Set the session from URL params
        const { data, error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        })

        if (error) {
          console.error('❌ Error setting session from callback:', error)
          clearTimeout(timeoutId)
          setLoading(false)
          return
        } else if (data.session?.user) {
          console.log('✅ Session set from callback')
          await loadUserWithProfile(data.session.user.id, data.session.user.email || '')
          setSession(data.session)

          // Clean up URL
          window.history.replaceState({}, document.title, window.location.pathname)
        }
      } else {
        // Normal initialization - check for existing session
        const { data: { session } } = await supabase.auth.getSession()

        if (session?.user) {
          console.log('✅ Existing session found:', session.user.email)
          await loadUserWithProfile(session.user.id, session.user.email || '')
          setSession(session)
        } else {
          console.log('ℹ️ No existing session')
        }
      }
    } catch (error) {
      console.error('❌ Error initializing auth:', error)
    } finally {
      clearTimeout(timeoutId)
      setLoading(false)
    }
  }

  /**
   * Load user with profile from database
   * Retries if profile is not found (trigger might still be running)
   */
  async function loadUserWithProfile(userId: string, email: string, retries = 2) {
    const startTime = Date.now()

    try {
      let profile = await getUserProfile(userId)

      // If profile not found, retry a few times (trigger might still be creating it)
      if (!profile && retries > 0) {
        console.log(`⏳ Profile not found, retrying... (${retries} attempts left)`)
        await new Promise(resolve => setTimeout(resolve, 1000)) // Wait 1 second

        // Check if we've exceeded 5 seconds total
        if (Date.now() - startTime > 5000) {
          console.warn('⚠️ Profile loading timeout - giving up')
        } else {
          profile = await getUserProfile(userId)
          if (!profile && retries > 1) {
            return loadUserWithProfile(userId, email, retries - 1)
          }
        }
      }

      // Set user even if profile is null (prevents infinite loading)
      setUser({
        id: userId,
        email,
        profile,
      })

      // If still no profile after retries, log helpful error but continue
      if (!profile) {
        console.error('⚠️ User profile could not be loaded')
        console.error('📋 This means the database schema is not set up correctly')
        console.error('🔧 Run database/schema_final.sql in Supabase SQL Editor')
      } else {
        console.log('✅ Profile loaded:', profile.full_name, `(${profile.role})`)
      }
    } catch (error) {
      console.error('❌ Error in loadUserWithProfile:', error)
      // Set user with null profile to prevent infinite loading
      setUser({
        id: userId,
        email,
        profile: null,
      })
    }
  }

  /**
   * Sign in with email and password
   */
  async function signIn(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      if (data.user) {
        await loadUserWithProfile(data.user.id, data.user.email || '')
      }
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  /**
   * Sign up with email, password, and full name
   */
  async function signUp(email: string, password: string, fullName: string) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
          // Redirect to home page after email confirmation
          emailRedirectTo: process.env.NEXT_PUBLIC_SITE_URL || window.location.origin,
        },
      })

      if (error) throw error

      // Check if email confirmation is required
      if (data.user && !data.session) {
        throw new Error('Please check your email to confirm your account.')
      }

      if (data.user && data.session) {
        // User is signed up and logged in (email confirmation disabled)
        await loadUserWithProfile(data.user.id, data.user.email || '')
      }
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  /**
   * Sign out
   */
  async function signOut() {
    // Timeout protection - force sign out after 3 seconds
    const timeoutId = setTimeout(() => {
      console.warn('⚠️ Sign out timeout - forcing logout')
      setUser(null)
      setSession(null)
      setLoading(false)
      router.push('/')
    }, 3000)

    try {
      console.log('👋 Signing out...')
      setLoading(true)

      const { error } = await supabase.auth.signOut()

      clearTimeout(timeoutId)

      if (error) {
        console.error('❌ Sign out error:', error)
        throw error
      }

      console.log('✅ Signed out successfully')
      setUser(null)
      setSession(null)
      setLoading(false)
      router.push('/')
    } catch (error) {
      console.error('❌ Error during sign out:', error)
      clearTimeout(timeoutId)
      setLoading(false)
      // Force sign out on client side even if Supabase fails
      setUser(null)
      setSession(null)
      router.push('/')
    }
  }

  /**
   * Send password reset email
   */
  async function resetPassword(email: string) {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || window.location.origin}/reset-password`,
      })

      if (error) throw error
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  /**
   * Update password (after reset)
   */
  async function updatePassword(newPassword: string) {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (error) throw error
    } catch (error) {
      throw new Error(handleSupabaseError(error))
    }
  }

  /**
   * Refresh user profile from database
   */
  async function refreshProfile() {
    if (!user) return

    const profile = await getUserProfile(user.id)
    setUser({
      ...user,
      profile,
    })
  }

  const value: AuthContextType = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    refreshProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/**
 * useAuth hook
 * Custom hook to access auth context
 * Throws error if used outside of AuthProvider
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

/**
 * Hook to check if user is admin
 */
export function useIsAdmin(): boolean {
  const { user } = useAuth()
  return user?.profile?.role === 'admin'
}

/**
 * Hook to require authentication
 * Redirects to login if not authenticated
 */
export function useRequireAuth() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
  }, [user, loading, router])

  return { user, loading }
}
