'use client'

// ============================================
// User Context for Authentication State
// ============================================
import React, { createContext, useContext, useState, ReactNode } from 'react'
import type { User, UserRole } from '@/types'

interface UserContextType {
  user: User
  login: (name: string, role: UserRole) => void
  logout: () => void
}

const UserContext = createContext<UserContextType | undefined>(undefined)

/**
 * UserProvider component
 * Wraps the application and provides user authentication state
 */
export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>({
    name: '',
    role: null,
  })

  /**
   * Login function
   * Sets the user name and role in state
   */
  const login = (name: string, role: UserRole) => {
    if (!name.trim()) {
      return
    }
    setUser({
      name: name.trim(),
      role,
    })
  }

  /**
   * Logout function
   * Clears user state and returns to login screen
   */
  const logout = () => {
    setUser({
      name: '',
      role: null,
    })
  }

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  )
}

/**
 * useUser hook
 * Custom hook to access user context
 * Throws error if used outside of UserProvider
 */
export function useUser() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}
