import React, { useState } from 'react'
import Sidebar from '../../../components/Sidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import { useSidebar } from '../../../hooks/useSidebar'
import PasswordSettings from './PasswordSettings'
import FAQManagement from './FAQManagement'
import PartnerManagement from './PartnerManagement'
import { toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { updatePassword } from '../../../utils/api/management'
import { FaQuestionCircle, FaHandshake, FaLock } from 'react-icons/fa'

const Setting = () => {
  const { isCollapsed } = useSidebar()
  // Deteksi role
  const userRole = localStorage.getItem('role') || 'participant'

  // State untuk edit password
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState(null)
  const [passwordError, setPasswordError] = useState(null)

  // State untuk tab admin
  const [activeTab, setActiveTab] = useState('faq')

  // API update password
  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    setPasswordLoading(true)
    setPasswordSuccess(null)
    setPasswordError(null)
    
    try {
      await updatePassword({
        old_password: oldPassword,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      })


      // Clear form fields
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      
      // Set success message
      setPasswordSuccess('Password berhasil diupdate!')
      toast.success('Password berhasil diupdate!')
      
    } catch (err) {
      
      // Set error message
      const errorMessage = err.message || 'Gagal update password. Silakan coba lagi.'
      setPasswordError(errorMessage)
      toast.error(errorMessage)
      
    } finally {
      setPasswordLoading(false)
    }
  }

  // Participant/Mentor view
  if (userRole === 'participant' || userRole === 'mentor') {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <div className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="w-full">
              {/* Header Section - Mobile Responsive */}
              <div className="mb-6 sm:mb-8">
                <div className="bg-white rounded-md p-4 sm:p-6 shadow-sm border border-gray-100">
                  <div className="mb-4 sm:mb-6">
                    <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
                      Account Settings
                    </h1>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">
                      Manage your account settings and preferences.
                    </p>
                  </div>
                </div>
              </div>

              {/* Settings Sections */}
              <div className="space-y-6">
                <PasswordSettings
                  oldPassword={oldPassword}
                  setOldPassword={setOldPassword}
                  newPassword={newPassword}
                  setNewPassword={setNewPassword}
                  confirmPassword={confirmPassword}
                  setConfirmPassword={setConfirmPassword}
                  passwordLoading={passwordLoading}
                  passwordSuccess={passwordSuccess}
                  passwordError={passwordError}
                  onUpdatePassword={handleUpdatePassword}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Admin view
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="w-full">
            {/* Header Section - Mobile Responsive */}
            <div className="mb-6 sm:mb-8">
              <div className="bg-white rounded-md p-4 sm:p-6 shadow-sm border border-gray-100">
                <div className="mb-4 sm:mb-6">
                  <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
                    Settings
                  </h1>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1">
                    Manage system settings and your account preferences.
                  </p>
                </div>
              </div>
            </div>

            {/* Tab Navigation - Mobile Responsive */}
            <div className="mb-6 sm:mb-8">
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex flex-wrap gap-2 sm:gap-0 sm:space-x-8">
                  <button
                    onClick={() => setActiveTab('faq')}
                    className={`py-2 px-1 border-b-2 font-medium text-xs sm:text-sm flex items-center gap-1 sm:gap-2 transition-colors duration-200 ${
                      activeTab === 'faq'
                        ? 'border-pink-500 text-pink-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <FaQuestionCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden xs:inline">FAQ Management</span>
                    <span className="xs:hidden">FAQ</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('partner')}
                    className={`py-2 px-1 border-b-2 font-medium text-xs sm:text-sm flex items-center gap-1 sm:gap-2 transition-colors duration-200 ${
                      activeTab === 'partner'
                        ? 'border-pink-500 text-pink-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <FaHandshake className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden xs:inline">Partner Management</span>
                    <span className="xs:hidden">Partner</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('password')}
                    className={`py-2 px-1 border-b-2 font-medium text-xs sm:text-sm flex items-center gap-1 sm:gap-2 transition-colors duration-200 ${
                      activeTab === 'password'
                        ? 'border-pink-500 text-pink-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <FaLock className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden xs:inline">Password Settings</span>
                    <span className="xs:hidden">Password</span>
                  </button>
                </nav>
              </div>
            </div>

            {/* Tab Content - Mobile Responsive */}
            <div className="bg-white rounded-md shadow-sm border border-gray-100 p-4 sm:p-6">
              {activeTab === 'faq' && (
                <div className="animate-fade-in">
                  <div className="mb-4 sm:mb-6">
                    <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
                      FAQ Management
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-600">
                      Manage frequently asked questions for your platform.
                    </p>
                  </div>
                  <FAQManagement />
                </div>
              )}

              {activeTab === 'partner' && (
                <div className="animate-fade-in">
                  <div className="mb-4 sm:mb-6">
                    <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
                      Partner Management
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-600">
                      Manage partner companies and their information.
                    </p>
                  </div>
                  <PartnerManagement />
                </div>
              )}

              {activeTab === 'password' && (
                <div className="animate-fade-in">
                  <div className="mb-4 sm:mb-6">
                    <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
                      Password Settings
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-600">
                      Update your password to keep your account secure.
                    </p>
                  </div>
                  <PasswordSettings
                    oldPassword={oldPassword}
                    setOldPassword={setOldPassword}
                    newPassword={newPassword}
                    setNewPassword={setNewPassword}
                    confirmPassword={confirmPassword}
                    setConfirmPassword={setConfirmPassword}
                    passwordLoading={passwordLoading}
                    passwordSuccess={passwordSuccess}
                    passwordError={passwordError}
                    onUpdatePassword={handleUpdatePassword}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Setting
