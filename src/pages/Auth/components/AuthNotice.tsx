import React from 'react'
import { AlertCircle, Info, XCircle } from 'lucide-react'
import type { GoogleNotice } from '../utils/googleAuthOutcome'

const TONES = {
  info: { box: 'bg-[#F0F7E0] border-[#D6DFBD] text-[#1A4602]', Icon: Info },
  warning: { box: 'bg-amber-50 border-amber-200 text-amber-900', Icon: AlertCircle },
  error: { box: 'bg-red-50 border-red-200 text-red-800', Icon: XCircle },
} as const

/** Pemberitahuan hasil login Google, tampil di atas form Masuk/Daftar. */
const AuthNotice: React.FC<{ notice: GoogleNotice }> = ({ notice }) => {
  const { box, Icon } = TONES[notice.tone]

  return (
    <div role="status" className={`mb-5 flex gap-2.5 rounded-xl border px-3.5 py-3 ${box}`}>
      <Icon className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
      <div className="text-sm leading-snug">
        <p className="font-semibold">{notice.title}</p>
        <p className="mt-0.5 opacity-90">{notice.text}</p>
      </div>
    </div>
  )
}

export default AuthNotice
