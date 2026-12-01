import React, { useState, useEffect, useRef } from 'react'

const InputModal = ({ 
  isOpen, 
  onConfirm, 
  onCancel, 
  title = 'Input Data', 
  message = 'Masukkan data yang diperlukan:',
  inputLabel = 'Input',
  inputPlaceholder = 'Masukkan data...',
  inputType = 'text',
  defaultValue = '',
  confirmText = 'Simpan',
  cancelText = 'Batal',
  required = true,
  showVisibilityOption = false,
  defaultVisibility = 'tertutup'
}) => {
  const [inputValue, setInputValue] = useState(defaultValue)
  const [visibility, setVisibility] = useState(defaultVisibility)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      setInputValue(defaultValue)
      setVisibility(defaultVisibility)
      setError('')
      // Focus input after modal opens
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus()
        }
      }, 100)
    }
  }, [isOpen, defaultValue, defaultVisibility])

  const handleConfirm = () => {
    if (required && !inputValue.trim()) {
      setError(`${inputLabel} wajib diisi`)
      return
    }
    const result = showVisibilityOption 
      ? { title: inputValue.trim(), visibility }
      : inputValue.trim()
    
    onConfirm(result)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleConfirm()
    } else if (e.key === 'Escape') {
      onCancel()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-md shadow-2xl p-6 sm:p-8 w-full max-w-md mx-auto relative animate-slideUp">
        {/* Icon */}
        <div className="flex items-center justify-center mb-6">
          <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            {title}
          </h2>
          <p className="text-gray-600 text-xs leading-relaxed">
            {message}
          </p>
        </div>

        {/* Input Field */}
        <div className="mb-6">
          <label className="block text-xs font-medium text-gray-700 mb-2">
            {inputLabel}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
          <input
            ref={inputRef}
            type={inputType}
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value)
              if (error) setError('')
            }}
            onKeyPress={handleKeyPress}
            placeholder={inputPlaceholder}
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors text-xs ${
              error ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-gray-400'
            }`}
          />
          {error && (
            <p className="mt-1 text-xs text-red-600 flex items-center">
              <svg className="w-3 h-3 mr-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </p>
          )}
        </div>

        {/* Visibility Option */}
        {showVisibilityOption && (
          <div className="mb-6">
            <label className="block text-xs font-medium text-gray-700 mb-3">
              Status Materi
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setVisibility('tertutup')}
                className={`flex-1 px-4 py-3 border rounded-md font-medium transition-all duration-200 ${
                  visibility === 'tertutup'
                    ? 'border-pink-300 bg-pink-50 text-pink-700'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                  </svg>
                  <span>Tertutup</span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setVisibility('pratinjau')}
                className={`flex-1 px-4 py-3 border rounded-md font-medium transition-all duration-200 ${
                  visibility === 'pratinjau'
                    ? 'border-pink-300 bg-pink-50 text-pink-700'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span>Pratinjau</span>
                </div>
              </button>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              {visibility === 'tertutup' 
                ? 'Materi hanya dapat diakses oleh peserta yang sudah membayar'
                : 'Materi dapat diakses oleh semua peserta sebagai pratinjau'
              }
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 justify-center">
          <button
            onClick={onCancel}
            className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-md hover:bg-gray-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            className="px-6 py-3 bg-pink-600 text-white font-medium rounded-md hover:bg-pink-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2"
          >
            {confirmText}
          </button>
        </div>

        {/* Help Text */}
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            Tekan Enter untuk menyimpan atau Escape untuk membatalkan
          </p>
        </div>
      </div>
    </div>
  )
}

export default InputModal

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

