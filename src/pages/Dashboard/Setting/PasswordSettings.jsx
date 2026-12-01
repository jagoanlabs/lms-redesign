import React, { useState } from 'react'
// import { updatePassword } from '../../../utils/api/management'
import { toast } from 'react-toastify'
import {
  FiEye,
  FiEyeOff,
  FiLock,
  FiShield,
  FiCheckCircle,
} from 'react-icons/fi'

const PasswordSettings = ({
  oldPassword,
  setOldPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  passwordLoading,
  passwordSuccess,
  passwordError,
  onUpdatePassword,
}) => {
  const [showOldPassword, setShowOldPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Password strength checker
  const getPasswordStrength = (password) => {
    if (!password) return { score: 0, label: '', color: 'gray' }

    let score = 0
    if (password.length >= 6) score++
    if (password.length >= 8) score++
    if (/[a-z]/.test(password)) score++
    if (/[A-Z]/.test(password)) score++
    if (/[0-9]/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password)) score++

    if (score <= 2) return { score, label: 'Lemah', color: 'red' }
    if (score <= 4) return { score, label: 'Sedang', color: 'yellow' }
    return { score, label: 'Kuat', color: 'green' }
  }

  const passwordStrength = getPasswordStrength(newPassword)

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validasi password
    if (newPassword.length < 6) {
      toast.error('Password baru minimal 6 karakter')
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error('Konfirmasi password tidak cocok')
      return
    }

    // Call parent update function
    await onUpdatePassword(e)
  }

  return (
    <div className="w-full">


      {/* Error Message - Mobile Responsive */}
      {passwordError && (
        <div className="mb-3 sm:mb-4 bg-red-50 border border-red-200 rounded-md p-2 sm:p-3">
          <div className="flex items-center">
            <svg className="h-3 w-3 sm:h-4 sm:w-4 text-red-400 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-xs sm:text-sm text-red-800">{passwordError}</p>
          </div>
        </div>
      )}

      {/* Success Message - Mobile Responsive */}
      {passwordSuccess && (
        <div className="mb-3 sm:mb-4 bg-green-50 border border-green-200 rounded-md p-2 sm:p-3">
          <div className="flex items-center">
            <svg className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <p className="text-xs sm:text-sm text-green-800">{passwordSuccess}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        {/* Password Fields Grid - Mobile Responsive */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {/* Current Password - Mobile Responsive */}
          <div className="bg-white rounded-md border border-gray-200 p-3 sm:p-4">
            <div className="flex items-center gap-2 mb-2 sm:mb-3">
              <div className="w-5 h-5 sm:w-6 sm:h-6 bg-gray-100 rounded-md flex items-center justify-center">
                <FiLock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gray-600" />
              </div>
              <label className="text-xs sm:text-sm font-medium text-gray-900">
                Current Password
              </label>
            </div>
            <div className="relative">
              <input
                type={showOldPassword ? 'text' : 'password'}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full px-3 py-2.5 sm:py-2 pr-10 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors text-sm"
                placeholder="Enter current password"
                required
              />
              <button
                type="button"
                onClick={() => setShowOldPassword(!showOldPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showOldPassword ? (
                  <FiEyeOff className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                ) : (
                  <FiEye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                )}
              </button>
            </div>
          </div>

          {/* New Password - Mobile Responsive */}
          <div className="bg-white rounded-md border border-gray-200 p-3 sm:p-4">
            <div className="flex items-center gap-2 mb-2 sm:mb-3">
              <div className="w-5 h-5 sm:w-6 sm:h-6 bg-pink-100 rounded-md flex items-center justify-center">
                <FiShield className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-pink-600" />
              </div>
              <label className="text-xs sm:text-sm font-medium text-gray-900">
                New Password
              </label>
            </div>
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2.5 sm:py-2 pr-10 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors text-sm"
                placeholder="Enter new password"
                required
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showNewPassword ? (
                  <FiEyeOff className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                ) : (
                  <FiEye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Confirm Password - Mobile Responsive */}
        <div className="bg-white rounded-md border border-gray-200 p-3 sm:p-4">
          <div className="flex items-center gap-2 mb-2 sm:mb-3">
            <div className="w-5 h-5 sm:w-6 sm:h-6 bg-blue-100 rounded-md flex items-center justify-center">
              <FiCheckCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-blue-600" />
            </div>
            <label className="text-xs sm:text-sm font-medium text-gray-900">
              Confirm New Password
            </label>
          </div>
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`w-full px-3 py-2.5 sm:py-2 pr-10 border rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors text-sm ${
                confirmPassword && newPassword !== confirmPassword
                  ? 'border-red-300 bg-red-50'
                  : confirmPassword && newPassword === confirmPassword
                    ? 'border-green-300 bg-green-50'
                    : 'border-gray-300'
              }`}
              placeholder="Confirm new password"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showConfirmPassword ? (
                <FiEyeOff className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              ) : (
                <FiEye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
            </button>
          </div>

          {/* Password Match Indicator - Mobile Responsive */}
          {confirmPassword && (
            <div className="mt-2 flex items-center gap-1">
              {newPassword === confirmPassword ? (
                <>
                  <FiCheckCircle className="w-3 h-3 text-green-500" />
                  <span className="text-xs text-green-600">Passwords match</span>
                </>
              ) : (
                <>
                  <svg className="w-3 h-3 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  <span className="text-xs text-red-600">Passwords don't match</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Password Strength Indicator */}
        {newPassword && (
          <div className="bg-gray-50 rounded-md p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Password Strength</span>
              <span
                className={`text-sm font-medium ${
                  passwordStrength.color === 'red'
                    ? 'text-red-600'
                    : passwordStrength.color === 'yellow'
                      ? 'text-yellow-600'
                      : 'text-green-600'
                }`}
              >
                {passwordStrength.label}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-md h-2 mb-3">
              <div
                className={`h-2 rounded-md transition-all duration-300 ${
                  passwordStrength.color === 'red'
                    ? 'bg-red-500'
                    : passwordStrength.color === 'yellow'
                      ? 'bg-yellow-500'
                      : 'bg-green-500'
                }`}
                style={{ width: `${(passwordStrength.score / 6) * 100}%` }}
              ></div>
            </div>
            
            {/* Password Requirements */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className={`flex items-center gap-2 ${newPassword.length >= 6 ? 'text-green-600' : 'text-gray-500'}`}>
                <div className={`w-1.5 h-1.5 rounded-md ${newPassword.length >= 6 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                Min 6 characters
              </div>
              <div className={`flex items-center gap-2 ${newPassword.length >= 8 ? 'text-green-600' : 'text-gray-500'}`}>
                <div className={`w-1.5 h-1.5 rounded-md ${newPassword.length >= 8 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                Min 8 characters
              </div>
              <div className={`flex items-center gap-2 ${/[a-z]/.test(newPassword) ? 'text-green-600' : 'text-gray-500'}`}>
                <div className={`w-1.5 h-1.5 rounded-md ${/[a-z]/.test(newPassword) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                Lowercase
              </div>
              <div className={`flex items-center gap-2 ${/[A-Z]/.test(newPassword) ? 'text-green-600' : 'text-gray-500'}`}>
                <div className={`w-1.5 h-1.5 rounded-md ${/[A-Z]/.test(newPassword) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                Uppercase
              </div>
              <div className={`flex items-center gap-2 ${/[0-9]/.test(newPassword) ? 'text-green-600' : 'text-gray-500'}`}>
                <div className={`w-1.5 h-1.5 rounded-md ${/[0-9]/.test(newPassword) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                Number
              </div>
              <div className={`flex items-center gap-2 ${/[^A-Za-z0-9]/.test(newPassword) ? 'text-green-600' : 'text-gray-500'}`}>
                <div className={`w-1.5 h-1.5 rounded-md ${/[^A-Za-z0-9]/.test(newPassword) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                Special char
              </div>
            </div>
          </div>
        )}

        {/* Submit Button - Mobile Responsive */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="submit"
            disabled={
              passwordLoading ||
              !oldPassword ||
              !newPassword ||
              !confirmPassword ||
              newPassword !== confirmPassword
            }
            className="px-4 sm:px-6 py-2.5 sm:py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2 text-xs sm:text-sm font-medium"
          >
            {passwordLoading ? (
              <>
                <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Updating...</span>
              </>
            ) : (
              <>
                <FiShield className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Update Password</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default PasswordSettings
