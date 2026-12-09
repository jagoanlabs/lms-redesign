// BENAR
import React, { createContext, useState, useEffect, useCallback } from 'react'

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  // Anda bisa menginisialisasi dengan null jika belum ada user
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Check authentication status
  const checkAuthStatus = useCallback(() => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    const userName = localStorage.getItem('name')
    const userRole = localStorage.getItem('role')
    
    const hasToken = token && token.trim() !== ''
    const hasUserData = userName && userRole
    
    setIsAuthenticated(hasToken && hasUserData)
    
    if (hasUserData) {
      const userData = { user: userName, role: userRole }
      setUser(userData)
    } else {
      setUser(null)
    }
    
    return hasToken && hasUserData
  }, [])

  useEffect(() => {
    checkAuthStatus()
  }, [checkAuthStatus])

  // Listen for storage changes (when user logs in/out in another tab)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (['token', 'name', 'role'].includes(e.key)) {
        checkAuthStatus()
      }
    }

    // Refresh token ditolak server (sesi habis/akun diblokir) di tab ini: data login sudah dihapus
    // oleh tokenRefresh.js, perbarui state agar ProtectedRoute mengalihkan ke halaman login.
    const handleSessionExpired = () => checkAuthStatus()

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('auth:session-expired', handleSessionExpired)
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('auth:session-expired', handleSessionExpired)
    }
  }, [checkAuthStatus])

  // Pass user, setUser, isAuthenticated, and checkAuthStatus
  return (
    <AuthContext.Provider value={{ 
      user, 
      setUser, 
      isAuthenticated, 
      checkAuthStatus 
    }}>
      {children}
    </AuthContext.Provider>
  )
}
