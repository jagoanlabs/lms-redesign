import React from 'react'

const ErrorModal = ({ isOpen, onOk, message, title = 'Terjadi Kesalahan' }) => {
  if (!isOpen) return null

  // Parse error message untuk memberikan informasi yang lebih spesifik
  const getSpecificErrorMessage = (msg) => {
    if (msg.includes('experience') && msg.includes('integer')) {
      return {
        title: 'Gagal Memperbarui Profile',
        message: 'Data tidak valid: Field Pengalaman harus berupa angka (0-50 tahun).',
        helpText: 'Silakan masukkan jumlah tahun pengalaman kerja Anda dalam bentuk angka.'
      }
    }
    if (msg.includes('experience') && msg.includes('angka')) {
      return {
        title: 'Gagal Memperbarui Profile', 
        message: 'Data tidak valid: Field Pengalaman harus berupa angka.',
        helpText: 'Silakan masukkan jumlah tahun pengalaman kerja Anda dalam bentuk angka.'
      }
    }
    if (msg.includes('experience') && (msg.includes('kurang') || msg.includes('lebih'))) {
      return {
        title: 'Gagal Memperbarui Profile',
        message: 'Data tidak valid: Field Pengalaman tidak valid.',
        helpText: 'Silakan masukkan jumlah tahun pengalaman antara 0-50 tahun.'
      }
    }
    return {
      title,
      message: msg,
      helpText: 'Silakan coba lagi atau hubungi administrator jika masalah berlanjut'
    }
  }

  const errorInfo = getSpecificErrorMessage(message)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-md shadow-2xl p-6 sm:p-8 w-full max-w-md mx-auto relative animate-slideUp">
        {/* Error Icon */}
        <div className="flex items-center justify-center mb-6">
          <div className="w-16 h-16 bg-red-100 rounded-md flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
            {errorInfo.title}
          </h2>
          <p className="text-gray-600 text-sm leading-relaxed">
            {errorInfo.message}
          </p>
        </div>

        {/* Action Button */}
        <div className="flex justify-center">
          <button
            onClick={onOk}
            className="px-6 py-3 bg-red-600 text-white font-medium rounded-md hover:bg-red-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
          >
            Saya Mengerti
          </button>
        </div>

        {/* Help Text */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            {errorInfo.helpText}
          </p>
        </div>
      </div>
    </div>
  )
}

export default ErrorModal

// CSS untuk animasi modal
const modalStyles = `
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(20px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .animate-slideUp {
    animation: slideUp 0.3s ease-out;
  }
`

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style')
  styleSheet.textContent = modalStyles
  document.head.appendChild(styleSheet)
}
