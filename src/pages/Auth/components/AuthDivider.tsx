import React from 'react'

/** Garis pemisah antara tombol Google dan form email. */
const AuthDivider: React.FC<{ label: string }> = ({ label }) => (
  <div className="relative my-5" role="separator" aria-label={label}>
    <div className="absolute inset-0 flex items-center" aria-hidden="true">
      <div className="w-full border-t border-[#DDEADD]" />
    </div>
    <div className="relative flex justify-center">
      <span className="px-3 bg-white text-xs text-[#6B786B] font-medium">{label}</span>
    </div>
  </div>
)

export default AuthDivider
