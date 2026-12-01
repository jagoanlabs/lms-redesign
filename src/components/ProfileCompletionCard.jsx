import React from 'react'
import { FiUser, FiCreditCard, FiCheckCircle, FiAlertCircle } from 'react-icons/fi'
import { Link } from 'react-router-dom'

const ProfileCompletionCard = ({ 
  profileCompletion, 
  hasBankAccount, 
  onDismiss 
}) => {
  const getCompletionColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600'
    if (percentage >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getCompletionBgColor = (percentage) => {
    if (percentage >= 80) return 'bg-green-100'
    if (percentage >= 60) return 'bg-yellow-100'
    return 'bg-red-100'
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Kelengkapan Data Mentor
        </h3>
        <button
          onClick={onDismiss}
          className="text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Tutup"
        >
          <FiAlertCircle className="h-5 w-5" />
        </button>
      </div>

      <div className="space-y-4">
        {/* Profile Completion */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${getCompletionBgColor(profileCompletion.completionPercentage)}`}>
              <FiUser className={`h-5 w-5 ${getCompletionColor(profileCompletion.completionPercentage)}`} />
            </div>
            <div>
              <p className="font-medium text-gray-900">Profile</p>
              <p className="text-sm text-gray-600">
                {profileCompletion.completionPercentage}% lengkap
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {profileCompletion.isComplete ? (
              <FiCheckCircle className="h-5 w-5 text-green-600" />
            ) : (
              <Link
                to="/profile"
                className="text-pink-600 hover:text-pink-700 text-sm font-medium"
              >
                Lengkapi
              </Link>
            )}
          </div>
        </div>

        {/* Bank Account */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${hasBankAccount ? 'bg-green-100' : 'bg-red-100'}`}>
              <FiCreditCard className={`h-5 w-5 ${hasBankAccount ? 'text-green-600' : 'text-red-600'}`} />
            </div>
            <div>
              <p className="font-medium text-gray-900">Akun Bank</p>
              <p className="text-sm text-gray-600">
                {hasBankAccount ? 'Sudah ditambahkan' : 'Belum ditambahkan'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {hasBankAccount ? (
              <FiCheckCircle className="h-5 w-5 text-green-600" />
            ) : (
              <Link
                to="/bank"
                className="text-pink-600 hover:text-pink-700 text-sm font-medium"
              >
                Tambah
              </Link>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="pt-2">
          <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
            <span>Progress Keseluruhan</span>
            <span>{Math.round((profileCompletion.completionPercentage + (hasBankAccount ? 100 : 0)) / 2)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-pink-500 to-rose-500 h-2 rounded-full transition-all duration-300"
              style={{ 
                width: `${Math.round((profileCompletion.completionPercentage + (hasBankAccount ? 100 : 0)) / 2)}%` 
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileCompletionCard
