import React from 'react'

interface PasswordStrengthIndicatorProps {
  strength: number
}

const STRENGTH_LABELS: Record<number, string> = {
  0: 'Sangat Lemah',
  1: 'Sangat Lemah',
  2: 'Lemah',
  3: 'Sedang',
  4: 'Kuat',
  5: 'Sangat Kuat',
}

const STRENGTH_COLORS: Record<number, string> = {
  0: 'bg-red-400',
  1: 'bg-red-400',
  2: 'bg-orange-400',
  3: 'bg-amber-400',
  4: 'bg-[#587B18]',
  5: 'bg-[#1A4602]',
}

const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({
  strength,
}) => {
  return (
    <div className="mt-2">
      <div className="flex items-center gap-2.5">
        <div className="flex-1 bg-[#F0F7E0] rounded-full h-1.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              STRENGTH_COLORS[strength] || 'bg-[#DDEADD]'
            }`}
            style={{ width: `${(strength / 5) * 100}%` }}
          />
        </div>
        <span className="text-xs text-[#4A5A4A] font-medium whitespace-nowrap">
          {STRENGTH_LABELS[strength] || ''}
        </span>
      </div>
    </div>
  )
}

export default PasswordStrengthIndicator
