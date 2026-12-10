import React from 'react'
import { toast } from 'react-toastify'

/** Bilah progres dengan penanda batas syarat sertifikat. */
export const RequirementProgress: React.FC<{
  progress: number
  minProgress: number
  label?: string
  size?: 'sm' | 'md'
}> = ({ progress, minProgress, label, size = 'md' }) => {
  const value = Math.max(0, Math.min(100, Math.round(progress)))
  const min = Math.max(0, Math.min(100, minProgress))
  const reached = value >= min
  return (
    <div className="w-full">
      <div
        className={`relative w-full overflow-visible rounded-full bg-[#EEF3EE] ${size === 'sm' ? 'h-2' : 'h-2.5'}`}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-label={label ?? `Progres ${value}%, syarat sertifikat ${min}%`}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${reached ? 'bg-[#587B18]' : 'bg-[#9DB85A]'}`}
          style={{ width: `${value}%` }}
        />
        {min < 100 && (
          <span
            className="absolute -top-1 bottom-[-4px] w-0.5 rounded-full bg-[#1A4602]"
            style={{ left: `calc(${min}% - 1px)` }}
            title={`Syarat sertifikat ${min}%`}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  )
}

export async function copyText(text: string, successMessage = 'Tersalin ke clipboard') {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
    } else {
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    toast.success(successMessage)
  } catch {
    toast.error('Gagal menyalin. Salin secara manual.')
  }
}
