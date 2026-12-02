import React from 'react'
import { GraduationCap, Briefcase, ChevronRight } from 'lucide-react'

interface RoleSelectionModalProps {
  isOpen: boolean
  selectedRole: 'participant' | 'mentor'
  onSelectRole: (role: 'participant' | 'mentor') => void
  onClose: () => void
}

const ROLE_OPTIONS: Array<{
  value: 'participant' | 'mentor'
  title: string
  description: string
  icon: typeof GraduationCap
}> = [
  {
    value: 'participant',
    title: 'Participant',
    description: 'Belajar dari berbagai kursus dan materi berkualitas',
    icon: GraduationCap,
  },
  {
    value: 'mentor',
    title: 'Mentor',
    description: 'Buat dan ajarkan kursus untuk membantu orang lain belajar',
    icon: Briefcase,
  },
]

const RoleSelectionModal: React.FC<RoleSelectionModalProps> = ({
  isOpen,
  selectedRole,
  onSelectRole,
  onClose,
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-[#081501]/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white border border-[#DDEADD] rounded-[20px] shadow-xl max-w-md w-full p-6">
        <div className="text-center mb-5">
          <h3 className="text-xl font-bold text-[#1A1F1A]">Pilih Peran Anda</h3>
          <p className="text-sm text-[#4A5A4A] mt-1">
            Tentukan tujuan Anda bergabung di Digital Agtech Indonesia
          </p>
        </div>

        <div className="space-y-3">
          {ROLE_OPTIONS.map((opt) => {
            const Icon = opt.icon
            const active = selectedRole === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onSelectRole(opt.value)
                  onClose()
                }}
                className={`w-full p-4 rounded-xl border text-left transition-all flex items-center gap-3.5 cursor-pointer ${
                  active
                    ? 'border-[#587B18] bg-[#F0F7E0]/60'
                    : 'border-[#DDEADD] hover:border-[#587B18]/40 hover:bg-[#F7FAF7]'
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-[#F0F7E0] border border-[#D6DFBD] flex items-center justify-center text-[#587B18] shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="font-bold text-[#1A1F1A] text-sm sm:text-base">
                    {opt.title}
                  </div>
                  <div className="text-xs text-[#4A5A4A]">{opt.description}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8E9B8E]" />
              </button>
            )
          })}
        </div>

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-[#4A5A4A] hover:text-[#1A1F1A] hover:underline cursor-pointer"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  )
}

export default RoleSelectionModal
