import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../hook/useAuth'

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  
  // Cek token langsung dari storage untuk keandalan (fallback jika context belum update)
  const token = localStorage.getItem('token') || sessionStorage.getItem('token')
  const isAuth = isAuthenticated || !!token

  useEffect(() => {
    if (!isAuth) {
      toast.error('Maaf Anda Harus Login Terlebih Dahulu', {
        position: "top-center",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      })
    }
  }, [isAuth])

  if (!isAuth) {
    // Jika belum login, alihkan ke halaman login dengan state redirect
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }

  // Jika children ada (wrapping component), render children. Jika tidak, render Outlet (layout route)
  return children ? children : <Outlet />
}

export default ProtectedRoute
