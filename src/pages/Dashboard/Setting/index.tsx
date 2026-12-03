import React, { useState } from 'react'
import { Handshake, HelpCircle, Lock, type LucideIcon } from 'lucide-react'
import { toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import DashboardLayout from '../../../components/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { updatePassword } from '../../../utils/api/management'
import FAQManagement from './FAQManagement'
import PartnerManagement from './PartnerManagement'
import PasswordSettings from './PasswordSettings'

type AdminTab = 'faq' | 'partner' | 'password'

interface TabItem {
  id: AdminTab
  label: string
  description: string
  icon: LucideIcon
}

const ADMIN_TABS: TabItem[] = [
  {
    id: 'faq',
    label: 'FAQ Management',
    description: 'Kelola daftar pertanyaan yang sering diajukan di platform.',
    icon: HelpCircle,
  },
  {
    id: 'partner',
    label: 'Partner Management',
    description: 'Kelola logo dan informasi perusahaan mitra.',
    icon: Handshake,
  },
  {
    id: 'password',
    label: 'Password & Keamanan',
    description: 'Perbarui kata sandi untuk menjaga keamanan akun Anda.',
    icon: Lock,
  },
]

const Setting: React.FC = () => {
  const userRole = localStorage.getItem('role') || 'participant'
  const isAdmin = userRole !== 'participant' && userRole !== 'mentor'

  const [activeTab, setActiveTab] = useState<AdminTab>('faq')
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)

  const handleUpdatePassword = async (e: React.FormEvent) => {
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
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordSuccess('Password berhasil diupdate!')
      toast.success('Password berhasil diupdate!')
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Gagal update password. Silakan coba lagi.'
      setPasswordError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setPasswordLoading(false)
    }
  }

  const passwordProps = {
    oldPassword,
    setOldPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    passwordLoading,
    passwordSuccess,
    passwordError,
    onUpdatePassword: handleUpdatePassword,
  }

  const activeMeta = ADMIN_TABS.find((t) => t.id === activeTab) || ADMIN_TABS[0]

  return (
    <DashboardLayout title="Settings">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
            {isAdmin ? 'Settings' : 'Account Settings'}
          </h2>
          <p className="text-sm text-[#4A5A4A] mt-1">
            {isAdmin
              ? 'Kelola konfigurasi sistem, mitra, FAQ, dan keamanan akun Anda.'
              : 'Kelola pengaturan keamanan dan kata sandi akun Anda.'}
          </p>
        </div>

        {!isAdmin ? (
          <Card className="border-[#DDEADD] bg-white shadow-sm">
            <CardHeader className="border-b border-[#DDEADD] pb-4">
              <CardTitle className="text-base text-[#1A1F1A]">Password & Keamanan</CardTitle>
              <p className="text-xs text-[#4A5A4A]">
                Perbarui kata sandi untuk menjaga keamanan akun Anda.
              </p>
            </CardHeader>
            <CardContent className="pt-6">
              <PasswordSettings {...passwordProps} />
            </CardContent>
          </Card>
        ) : (
          <div className="flex flex-col lg:flex-row lg:gap-8">
            {/* 2-Column Settings Sidebar (madiun-umkm-connect pattern) */}
            <aside className="w-full lg:w-56 shrink-0 mb-4 lg:mb-0">
              <nav
                aria-label="Settings navigation"
                className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0"
              >
                {ADMIN_TABS.map((tab) => {
                  const Icon = tab.icon
                  const isActive = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors text-left ${
                        isActive
                          ? 'bg-[#F0F7E0] text-[#1A4602] font-semibold'
                          : 'text-[#4A5A4A] hover:bg-white hover:text-[#1A1F1A] font-medium'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#587B18]' : 'text-[#4A5A4A]'
                        }`}
                      />
                      <span>{tab.label}</span>
                    </button>
                  )
                })}
              </nav>
            </aside>

            <div className="flex-1 min-w-0">
              <Card className="border-[#DDEADD] bg-white shadow-sm">
                <CardHeader className="border-b border-[#DDEADD] pb-4">
                  <CardTitle className="text-base text-[#1A1F1A]">
                    {activeMeta.label}
                  </CardTitle>
                  <p className="text-xs text-[#4A5A4A]">
                    {activeMeta.description}
                  </p>
                </CardHeader>
                <CardContent className="pt-6">
                  {activeTab === 'faq' && <FAQManagement />}
                  {activeTab === 'partner' && <PartnerManagement />}
                  {activeTab === 'password' && <PasswordSettings {...passwordProps} />}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Setting
