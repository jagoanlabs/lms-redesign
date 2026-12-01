import React from 'react'
import Sidebar from '../../../../components/Sidebar'
import DashboardHeader from '../../../../components/DashboardHeader'
import { useNavigate } from 'react-router-dom'

const ProfileError = ({ error, onRetry }) => {
  const navigate = useNavigate()

  const handleLoginRedirect = () => {
    navigate('/login')
  }

  const isLoginError = error === 'Anda belum login' || error.includes('login')

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen md:ml-64">
        <DashboardHeader />
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <div className="max-w-md w-full">
            <div className="bg-white rounded-md shadow-lg p-8 text-center">
              <div className="w-24 h-24 bg-red-100 rounded-md flex items-center justify-center mx-auto mb-6">
                <svg
                  className="w-12 h-12 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Oops! Terjadi kesalahan
              </h3>
              <p className="text-gray-600 mb-6">{error}</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                {isLoginError ? (
                  <button
                    onClick={handleLoginRedirect}
                    className="bg-pink-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-pink-700 transition-colors duration-200"
                  >
                    Login
                  </button>
                ) : (
                  <button
                    onClick={onRetry}
                    className="bg-pink-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-pink-700 transition-colors duration-200"
                  >
                    Coba Lagi
                  </button>
                )}
                {!isLoginError && (
                  <button
                    onClick={handleLoginRedirect}
                    className="bg-gray-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-gray-700 transition-colors duration-200"
                  >
                    Login
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileError
