import React, { useMemo } from 'react'
import { watermarkText } from './contentProtection'

/** Watermark miring berulang (nama · email tersamar · tanggal) di atas materi; tidak menghalangi klik. */
const Watermark: React.FC<{ className?: string; dark?: boolean }> = ({ className = '', dark = false }) => {
  const background = useMemo(() => {
    const text = watermarkText(localStorage.getItem('name'), localStorage.getItem('email'))
    const escaped = text.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    const fill = dark ? 'rgba(255,255,255,0.16)' : 'rgba(26,31,26,0.09)'
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="200"><text x="20" y="120" transform="rotate(-22 180 100)" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="600" fill="${fill}">${escaped}</text></svg>`
    return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`
  }, [dark])
  return <div aria-hidden="true" className={`pointer-events-none absolute inset-0 z-[5] select-none ${className}`} style={{ backgroundImage: background, backgroundRepeat: 'repeat' }} />
}

export default Watermark
