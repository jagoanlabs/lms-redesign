import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

/**
 * @returns {{ user: any, setUser: (user: any) => void, isAuthenticated: boolean, checkAuthStatus: () => void }}
 */
export const useAuth = () => {
  return useContext(AuthContext)
}
