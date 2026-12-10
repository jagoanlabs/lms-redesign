import React from 'react'
import { Link } from 'react-router-dom'
import { Check, Clock, RefreshCw, XCircle } from 'lucide-react'
import { useMentorApproval } from '../hooks/useMentorApproval'
import { useMentorCompleteness } from '../hooks/useMentorCompleteness'

type Step = { label: string; hint: string; state: 'done' | 'current' | 'todo'; action?: React.ReactNode }

const StepDot: React.FC<{ state: Step['state']; index: number }> = ({ state, index }) => (
  <span
    className={[
      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
      state === 'done' && 'bg-[#587B18] text-white',
      state === 'current' && 'bg-[#C9D829] text-[#1A4602] ring-4 ring-[#C9D829]/30',
      state === 'todo' && 'border-2 border-[#DDEADD] bg-white text-[#4A5A4A]',
    ]
      .filter(Boolean)
      .join(' ')}
    aria-hidden="true"
  >
    {state === 'done' ? <Check className="h-4 w-4" /> : index + 1}
  </span>
)

/**
 * Kartu status akun mentor yang belum disetujui: menjelaskan kenapa kursus belum bisa
 * dibuat, langkah yang sudah dan belum selesai, dan apa yang bisa dilakukan sambil menunggu.
 * Tidak tampil untuk mentor yang sudah disetujui atau role lain.
 */
const MentorApprovalNotice: React.FC = () => {
  const { isMentor, status, loading, refetch, isRefetching } = useMentorApproval()
  const { profileCompletion } = useMentorCompleteness()

  if (!isMentor || loading || status === 'approved') return null

  if (status === 'rejected') {
    return (
      <div role="status" className="rounded-2xl border border-red-200 bg-red-50 p-5 sm:p-6 flex gap-4">
        <XCircle className="h-6 w-6 shrink-0 text-red-600" aria-hidden="true" />
        <div>
          <h3 className="text-base font-bold text-red-900">Pendaftaran mentor tidak disetujui</h3>
          <p className="mt-1 text-sm text-red-900/80">
            Anda belum bisa membuat kursus. Hubungi admin bila ingin mengajukan ulang.
          </p>
        </div>
      </div>
    )
  }

  const profileDone = (profileCompletion?.completionPercentage ?? 0) >= 100
  const steps: Step[] = [
    { label: 'Akun mentor dibuat', hint: 'Pendaftaran Anda sudah kami terima.', state: 'done' },
    {
      label: 'Lengkapi profil',
      hint: profileDone
        ? 'Profil lengkap membantu admin meninjau lebih cepat.'
        : `Profil baru ${profileCompletion?.completionPercentage ?? 0}% lengkap. Profil lengkap mempercepat peninjauan.`,
      state: profileDone ? 'done' : 'current',
      action: profileDone ? undefined : (
        <Link to="/profile" className="text-xs font-semibold text-[#587B18] underline-offset-2 hover:underline">
          Lengkapi profil
        </Link>
      ),
    },
    {
      label: 'Persetujuan admin',
      hint: 'Kami kirim email begitu admin menyetujui akun Anda.',
      state: profileDone ? 'current' : 'todo',
    },
  ]

  return (
    <section
      role="status"
      aria-labelledby="mentor-approval-title"
      className="rounded-2xl border border-[#E8EDB0] bg-gradient-to-br from-[#FBFCEB] to-white p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C9D829]/30 text-[#4A6A12]">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 id="mentor-approval-title" className="text-base font-bold text-[#1A1F1A]">
              Akun mentor Anda sedang ditinjau admin
            </h3>
            <p className="mt-1 text-sm text-[#4A5A4A] max-w-2xl">
              Tombol <span className="font-semibold">Tambah Kursus</span> aktif setelah akun disetujui. Sambil
              menunggu, Anda bisa melengkapi profil dan menambahkan rekening bank.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isRefetching}
          className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#DDEADD] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1A1F1A] hover:border-[#587B18] hover:text-[#587B18] disabled:opacity-60 transition"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefetching ? 'animate-spin' : ''}`} aria-hidden="true" />
          {isRefetching ? 'Memeriksa…' : 'Cek status'}
        </button>
      </div>

      <ol className="mt-5 grid gap-4 sm:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.label} className="flex gap-3" aria-current={step.state === 'current' ? 'step' : undefined}>
            <StepDot state={step.state} index={i} />
            <div className="min-w-0">
              <p className={`text-sm font-semibold ${step.state === 'todo' ? 'text-[#4A5A4A]' : 'text-[#1A1F1A]'}`}>
                {step.label}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#4A5A4A]">{step.hint}</p>
              {step.action && <div className="mt-1">{step.action}</div>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default MentorApprovalNotice
